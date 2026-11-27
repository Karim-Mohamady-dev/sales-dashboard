import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowsClockwise,
  ChartBar,
  ChartLineUp,
  CheckCircle,
  CurrencyGbp,
  GlobeHemisphereWest,
  Package,
  ShoppingBag,
  Target,
  Trophy,
  Users,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  CHANNELS,
  NEXT_STATUS,
  ORDERS,
  TARGET,
  type Channel,
  type OrderStatus,
} from './data/orders'

const STATUS_KEY = 'sales-dash-statuses'
const LANG_KEY = 'sales-dash-lang'

function loadStatuses(): Record<string, OrderStatus> {
  try {
    const raw = localStorage.getItem(STATUS_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, OrderStatus> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === 'pending' || v === 'paid' || v === 'shipped') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  paid: 'bg-sky-100 text-sky-800 ring-sky-200',
  shipped: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
}

type Range = 'daily' | 'weekly'
type StatusFilter = 'all' | OrderStatus

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [statuses, setStatuses] = useState<Record<string, OrderStatus>>(loadStatuses)
  const [range, setRange] = useState<Range>('daily')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [activeNav, setActiveNav] = useState('dashboard')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  // Orders with any persisted status overrides applied
  const orders = useMemo(
    () =>
      ORDERS.map((o) => (statuses[o.id] ? { ...o, status: statuses[o.id] } : o)),
    [statuses],
  )

  const fmt = (n: number) =>
    new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0,
    }).format(n)

  // ---- Live-computed figures (nothing headline is hard-coded) ----
  const totalSales = useMemo(() => orders.reduce((s, o) => s + o.amount, 0), [orders])
  const orderCount = orders.length
  const avgOrder = Math.round(totalSales / orderCount)
  const targetPct = Math.round((totalSales / TARGET) * 100)
  const targetRemaining = TARGET - totalSales

  const statusCounts = useMemo(() => {
    const c: Record<OrderStatus, number> = { pending: 0, paid: 0, shipped: 0 }
    for (const o of orders) c[o.status] += 1
    return c
  }, [orders])

  // Chart data: daily (14 days) or weekly (2 weeks) — genuinely re-aggregated
  const chartData = useMemo(() => {
    if (range === 'weekly') {
      const weeks = [
        { label: t('chart.week1'), total: 0 },
        { label: t('chart.week2'), total: 0 },
      ]
      for (const o of orders) {
        const day = Number(o.date.slice(8, 10))
        weeks[day <= 19 ? 0 : 1].total += o.amount
      }
      return weeks
    }
    const days: { label: string; total: number }[] = []
    for (let d = 13; d <= 26; d++) {
      const date = `2026-11-${d}`
      days.push({
        label: String(d),
        total: orders.filter((o) => o.date === date).reduce((s, o) => s + o.amount, 0),
      })
    }
    return days
  }, [orders, range, t])

  const chartMax = Math.max(...chartData.map((d) => d.total), 1)

  // Top products ranked by revenue
  const topProducts = useMemo(() => {
    const map = new Map<string, { revenue: number; count: number }>()
    for (const o of orders) {
      const cur = map.get(o.product) ?? { revenue: 0, count: 0 }
      cur.revenue += o.amount
      cur.count += 1
      map.set(o.product, cur)
    }
    return [...map.entries()]
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenue - a.revenue)
  }, [orders])
  const topProductMax = topProducts[0]?.revenue ?? 1

  // Sales by channel
  const channelTotals = useMemo(() => {
    const map = new Map<Channel, number>()
    for (const o of orders) map.set(o.channel, (map.get(o.channel) ?? 0) + o.amount)
    return CHANNELS.map((c) => ({
      ...c,
      total: map.get(c.id) ?? 0,
      pct: Math.round(((map.get(c.id) ?? 0) / totalSales) * 100),
    })).sort((a, b) => b.total - a.total)
  }, [orders, totalSales])

  // Team leaderboard ranked by sales
  const leaderboard = useMemo(() => {
    const map = new Map<string, { revenue: number; count: number }>()
    for (const o of orders) {
      const cur = map.get(o.team) ?? { revenue: 0, count: 0 }
      cur.revenue += o.amount
      cur.count += 1
      map.set(o.team, cur)
    }
    return [...map.entries()]
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenue - a.revenue)
  }, [orders])

  const filteredOrders = useMemo(() => {
    const list = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)
    return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
  }, [orders, statusFilter])

  const advanceStatus = (id: string) => {
    setStatuses((prev) => {
      const current = prev[id] ?? ORDERS.find((o) => o.id === id)?.status ?? 'pending'
      const next = NEXT_STATUS[current]
      if (!next) return prev
      const nextState = { ...prev, [id]: next }
      try {
        localStorage.setItem(STATUS_KEY, JSON.stringify(nextState))
      } catch {
        // storage unavailable — status still updates for this session
      }
      return nextState
    })
  }

  const resetDemo = () => {
    try {
      localStorage.removeItem(STATUS_KEY)
    } catch {
      // ignore
    }
    setStatuses({})
    setStatusFilter('all')
  }

  const scrollTo = (id: string, section: string) => {
    setActiveNav(id)
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const today = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: ChartBar, section: 'top' },
    { id: 'chart', label: t('nav.chart'), icon: ChartLineUp, section: 'chart' },
    { id: 'products', label: t('nav.products'), icon: Package, section: 'products' },
    { id: 'orders', label: t('nav.orders'), icon: ShoppingBag, section: 'orders' },
    { id: 'team', label: t('nav.team'), icon: Users, section: 'team' },
  ]

  const statusFilters: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: t('orders.all'), count: orderCount },
    { id: 'pending', label: t('orders.pending'), count: statusCounts.pending },
    { id: 'paid', label: t('orders.paid'), count: statusCounts.paid },
    { id: 'shipped', label: t('orders.shipped'), count: statusCounts.shipped },
  ]

  const card = 'rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm'

  return (
    <div className="min-h-screen bg-zinc-100 font-sans text-zinc-900">
      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-e border-zinc-200 bg-white px-4 py-6 md:flex">
          <div className="flex items-center gap-2.5 px-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <CurrencyGbp size={22} weight="bold" />
            </span>
            <div>
              <p className="text-base font-extrabold leading-none tracking-tight">
                {t('app.name')}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">{t('app.tagline')}</p>
            </div>
          </div>

          <nav className="mt-8 space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id, item.section)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200'
                      : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800'
                  }`}
                >
                  <Icon size={19} weight={active ? 'fill' : 'regular'} />
                  {item.label}
                  {active && <span className="ms-auto h-2 w-2 rounded-full bg-emerald-600" />}
                </button>
              )
            })}
          </nav>

          <div className="mt-auto rounded-2xl bg-emerald-600 p-4 text-white">
            <p className="flex items-center gap-2 text-sm font-bold">
              <Target size={17} weight="fill" />
              {t('target.title')}
            </p>
            <p className="mt-2 text-2xl font-extrabold leading-none">{targetPct}%</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-800/50">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${Math.min(targetPct, 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-emerald-100">
              {fmt(totalSales)} / {fmt(TARGET)}
            </p>
          </div>
        </aside>

        {/* Main */}
        <main id="top" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t('header.title')}
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                {t('header.greeting')} · {today} · {t('header.subtitle')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetDemo}
                className="flex h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400"
              >
                <ArrowsClockwise size={17} />
                {t('actions.reset')}
              </button>
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="flex h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400"
              >
                <GlobeHemisphereWest size={17} />
                {lang === 'en' ? 'عربي' : 'English'}
              </button>
            </div>
          </header>

          {/* Stats row — all values computed live from the orders data */}
          <section
            className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
            aria-label="Sales statistics"
          >
            <div className="rounded-2xl border border-emerald-700 bg-emerald-600 p-5 text-white shadow-sm">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-100">
                <CurrencyGbp size={14} weight="bold" />
                {t('stats.totalSales')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none sm:text-4xl">
                {fmt(totalSales)}
              </p>
              <p className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-emerald-100">
                <ArrowUpRight size={14} weight="bold" />
                {t('stats.totalSalesSub')}
              </p>
            </div>

            <div className={card}>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <ShoppingBag size={14} className="text-emerald-600" />
                {t('stats.orders')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none">{orderCount}</p>
              <p className="mt-2.5 text-xs text-zinc-500">{t('stats.ordersSub')}</p>
              <p className="mt-1 text-xs font-semibold text-zinc-700">
                {statusCounts.shipped} {t('orders.shipped')} · {statusCounts.pending}{' '}
                {t('orders.pending')}
              </p>
            </div>

            <div className={card}>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <ChartBar size={14} className="text-emerald-600" />
                {t('stats.avgOrder')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none">{fmt(avgOrder)}</p>
              <p className="mt-2.5 text-xs text-zinc-500">{t('stats.avgOrderSub')}</p>
            </div>

            <div className={card}>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Target size={14} className="text-emerald-600" />
                {t('stats.target')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none">{targetPct}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.min(targetPct, 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                {fmt(targetRemaining)} {t('target.remaining')}
              </p>
            </div>
          </section>

          {/* Chart + channels */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section id="chart" className={`${card} scroll-mt-6 lg:col-span-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">{t('chart.title')}</h2>
                  <p className="mt-0.5 text-xs text-zinc-500">{t('chart.subtitle')}</p>
                </div>
                <div
                  className="flex rounded-full bg-zinc-100 p-1"
                  role="group"
                  aria-label="Chart range"
                >
                  {(['daily', 'weekly'] as Range[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRange(r)}
                      aria-pressed={range === r}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        range === r
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {t(`chart.${r}`)}
                    </button>
                  ))}
                </div>
              </div>

              <svg
                viewBox="0 0 600 240"
                className="mt-5 w-full"
                role="img"
                aria-label={t('chart.title')}
              >
                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <line
                    key={f}
                    x1="0"
                    x2="600"
                    y1={200 - f * 180}
                    y2={200 - f * 180}
                    stroke="#e4e4e7"
                    strokeWidth="1"
                  />
                ))}
                {chartData.map((d, i) => {
                  const n = chartData.length
                  const slot = 600 / n
                  const barW = Math.min(44, slot * 0.6)
                  const x = slot * i + (slot - barW) / 2
                  const h = (d.total / chartMax) * 180
                  const y = 200 - h
                  return (
                    <g key={d.label}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={Math.max(h, 2)}
                        rx="6"
                        fill="#059669"
                      >
                        <title>{`${d.label}: ${fmt(d.total)}`}</title>
                      </rect>
                      <text
                        x={x + barW / 2}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#3f3f46"
                      >
                        {fmt(d.total)}
                      </text>
                      <text
                        x={x + barW / 2}
                        y={222}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#71717a"
                      >
                        {d.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
              <p className="mt-1 text-xs text-zinc-500">
                {range === 'daily' ? '13 – 26 Nov 2026' : `${t('chart.week1')} · ${t('chart.week2')}`}
              </p>
            </section>

            <section id="channels" className={`${card} scroll-mt-6`}>
              <h2 className="text-base font-bold">{t('channels.title')}</h2>
              <p className="mt-0.5 text-xs text-zinc-500">{t('channels.subtitle')}</p>
              <div className="mt-5 space-y-4">
                {channelTotals.map((c) => (
                  <div key={c.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold">{t(`channels.${c.id}`)}</span>
                      <span className="text-sm font-bold">{fmt(c.total)}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${c.pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{c.pct}%</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-zinc-50 p-3.5 text-xs leading-relaxed text-zinc-600">
                {t('target.title')}: {fmt(totalSales)} / {fmt(TARGET)} — {targetPct}% ·{' '}
                {fmt(targetRemaining)} {t('target.remaining')}
              </div>
            </section>
          </div>

          {/* Top products + team */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section id="products" className={`${card} scroll-mt-6`}>
              <h2 className="text-base font-bold">{t('products.title')}</h2>
              <p className="mt-0.5 text-xs text-zinc-500">{t('products.subtitle')}</p>
              <ol className="mt-4 space-y-3.5">
                {topProducts.map((p, i) => (
                  <li key={p.name} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600/10 text-xs font-extrabold text-emerald-700">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{p.name}</span>
                        <span className="shrink-0 text-sm font-bold">{fmt(p.revenue)}</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${Math.round((p.revenue / topProductMax) * 100)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">
                        {p.count} {t('products.orders')}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section id="team" className={`${card} scroll-mt-6`}>
              <h2 className="text-base font-bold">{t('team.title')}</h2>
              <p className="mt-0.5 text-xs text-zinc-500">{t('team.subtitle')}</p>
              <ol className="mt-4 space-y-3">
                {leaderboard.map((m, i) => (
                  <li
                    key={m.name}
                    className="flex items-center gap-3 rounded-xl bg-zinc-50 px-3.5 py-3"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        i === 0
                          ? 'bg-amber-400 text-zinc-900'
                          : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      {i === 0 ? <Trophy size={16} weight="fill" /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                      {m.name}
                    </span>
                    <span className="shrink-0 text-xs text-zinc-500">
                      {m.count} {t('team.orders')}
                    </span>
                    <span className="w-20 shrink-0 text-end text-sm font-bold">
                      {fmt(m.revenue)}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Recent orders */}
          <section id="orders" className={`${card} mt-6 scroll-mt-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">{t('orders.title')}</h2>
                <p className="mt-0.5 text-xs text-zinc-500">{t('orders.subtitle')}</p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
                {statusFilters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    aria-pressed={statusFilter === f.id}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      statusFilter === f.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                    }`}
                  >
                    {f.label} · {f.count}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-start text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-500">
                    <th className="py-2.5 pe-3 text-start font-semibold">{t('orders.id')}</th>
                    <th className="py-2.5 pe-3 text-start font-semibold">
                      {t('orders.customer')}
                    </th>
                    <th className="py-2.5 pe-3 text-start font-semibold">
                      {t('orders.product')}
                    </th>
                    <th className="py-2.5 pe-3 text-start font-semibold">
                      {t('orders.channel')}
                    </th>
                    <th className="py-2.5 pe-3 text-start font-semibold">
                      {t('orders.amount')}
                    </th>
                    <th className="py-2.5 pe-3 text-start font-semibold">
                      {t('orders.status')}
                    </th>
                    <th className="py-2.5 text-start font-semibold">{t('orders.action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => {
                    const next = NEXT_STATUS[o.status]
                    return (
                      <tr key={o.id} className="border-b border-zinc-100 last:border-0">
                        <td className="py-3 pe-3 font-mono text-xs font-semibold text-zinc-700">
                          {o.id}
                        </td>
                        <td className="py-3 pe-3 font-medium">{o.customer}</td>
                        <td className="py-3 pe-3 text-zinc-600">{o.product}</td>
                        <td className="py-3 pe-3 text-zinc-600">{t(`channels.${o.channel}`)}</td>
                        <td className="py-3 pe-3 font-bold">{fmt(o.amount)}</td>
                        <td className="py-3 pe-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${STATUS_STYLE[o.status]}`}
                          >
                            {o.status === 'shipped' && <CheckCircle size={13} weight="fill" />}
                            {t(`orders.${o.status}`)}
                          </span>
                        </td>
                        <td className="py-3">
                          {next ? (
                            <button
                              type="button"
                              onClick={() => advanceStatus(o.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                            >
                              {t('orders.advance')}
                              <ArrowRight size={13} weight="bold" />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle size={14} weight="fill" />
                              {t('orders.done')}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="mt-10 border-t border-zinc-200 pt-5 pb-2 text-center">
            <p className="text-xs text-zinc-500">{t('footer.demo')}</p>
            <p className="mt-1 text-xs text-zinc-400">{t('footer.madeWith')}</p>
          </footer>
        </main>
      </div>
    </div>
  )
}
