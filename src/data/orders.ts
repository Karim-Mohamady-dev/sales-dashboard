export type Channel = 'online' | 'instore' | 'marketplace'
export type OrderStatus = 'pending' | 'paid' | 'shipped'

export interface Order {
  id: string
  date: string // ISO date, 2026-11-13 .. 2026-11-26
  customer: string
  product: string
  channel: Channel
  team: string
  amount: number // GBP
  status: OrderStatus
}

export const TARGET = 50000

// Demo orders for a fictional shop ("Northwind Trading").
// The amounts below sum to exactly £42,025 — verified by script, see README.
export const ORDERS: Order[] = [
  { id: 'ORD-1041', date: '2026-11-13', customer: 'Amelia Foster', product: 'Aurora Wireless Headphones', channel: 'online', team: 'Maya Chen', amount: 1450, status: 'shipped' },
  { id: 'ORD-1042', date: '2026-11-13', customer: 'Jack Thompson', product: 'Nimbus Laptop Stand', channel: 'instore', team: 'Omar Haddad', amount: 980, status: 'paid' },
  { id: 'ORD-1043', date: '2026-11-14', customer: 'Priya Nair', product: 'Halo Smart Watch', channel: 'online', team: 'Sofia Reyes', amount: 1890, status: 'shipped' },
  { id: 'ORD-1044', date: '2026-11-14', customer: 'Tom Becker', product: 'Lumen Desk Lamp', channel: 'marketplace', team: 'Liam O’Connor', amount: 640, status: 'paid' },
  { id: 'ORD-1045', date: '2026-11-15', customer: 'Grace Liu', product: 'Orbit Mechanical Keyboard', channel: 'online', team: 'Maya Chen', amount: 2250, status: 'shipped' },
  { id: 'ORD-1046', date: '2026-11-15', customer: 'Sam Whitfield', product: 'Drift Backpack', channel: 'instore', team: 'Omar Haddad', amount: 1120, status: 'pending' },
  { id: 'ORD-1047', date: '2026-11-16', customer: 'Elena Petrova', product: 'Aurora Wireless Headphones', channel: 'marketplace', team: 'Sofia Reyes', amount: 1780, status: 'paid' },
  { id: 'ORD-1048', date: '2026-11-16', customer: 'Daniel Osei', product: 'Nimbus Laptop Stand', channel: 'online', team: 'Liam O’Connor', amount: 950, status: 'pending' },
  { id: 'ORD-1049', date: '2026-11-17', customer: 'Hana Sato', product: 'Halo Smart Watch', channel: 'online', team: 'Maya Chen', amount: 2135, status: 'shipped' },
  { id: 'ORD-1050', date: '2026-11-17', customer: 'Chris Nolan', product: 'Lumen Desk Lamp', channel: 'instore', team: 'Omar Haddad', amount: 1290, status: 'paid' },
  { id: 'ORD-1051', date: '2026-11-18', customer: 'Fatima Al-Sayed', product: 'Orbit Mechanical Keyboard', channel: 'marketplace', team: 'Sofia Reyes', amount: 1980, status: 'shipped' },
  { id: 'ORD-1052', date: '2026-11-18', customer: 'Ben Carter', product: 'Drift Backpack', channel: 'online', team: 'Liam O’Connor', amount: 860, status: 'pending' },
  { id: 'ORD-1053', date: '2026-11-19', customer: 'Ingrid Larsen', product: 'Aurora Wireless Headphones', channel: 'online', team: 'Maya Chen', amount: 2680, status: 'shipped' },
  { id: 'ORD-1054', date: '2026-11-19', customer: 'Marcus Webb', product: 'Nimbus Laptop Stand', channel: 'instore', team: 'Omar Haddad', amount: 1000, status: 'paid' },
  { id: 'ORD-1055', date: '2026-11-20', customer: 'Zoe Ahmed', product: 'Halo Smart Watch', channel: 'marketplace', team: 'Sofia Reyes', amount: 1590, status: 'paid' },
  { id: 'ORD-1056', date: '2026-11-20', customer: 'Lucas Meyer', product: 'Lumen Desk Lamp', channel: 'online', team: 'Liam O’Connor', amount: 720, status: 'pending' },
  { id: 'ORD-1057', date: '2026-11-21', customer: 'Nina Rossi', product: 'Orbit Mechanical Keyboard', channel: 'online', team: 'Maya Chen', amount: 2140, status: 'shipped' },
  { id: 'ORD-1058', date: '2026-11-21', customer: 'Owen Price', product: 'Drift Backpack', channel: 'instore', team: 'Omar Haddad', amount: 1080, status: 'shipped' },
  { id: 'ORD-1059', date: '2026-11-22', customer: 'Aisha Bello', product: 'Aurora Wireless Headphones', channel: 'marketplace', team: 'Sofia Reyes', amount: 1870, status: 'paid' },
  { id: 'ORD-1060', date: '2026-11-22', customer: 'Harry Quinn', product: 'Nimbus Laptop Stand', channel: 'online', team: 'Liam O’Connor', amount: 990, status: 'pending' },
  { id: 'ORD-1061', date: '2026-11-23', customer: 'Mia Novak', product: 'Halo Smart Watch', channel: 'online', team: 'Maya Chen', amount: 2430, status: 'shipped' },
  { id: 'ORD-1062', date: '2026-11-23', customer: 'Leo Fontaine', product: 'Lumen Desk Lamp', channel: 'instore', team: 'Omar Haddad', amount: 1320, status: 'paid' },
  { id: 'ORD-1063', date: '2026-11-24', customer: 'Sara Lindqvist', product: 'Orbit Mechanical Keyboard', channel: 'marketplace', team: 'Sofia Reyes', amount: 1720, status: 'shipped' },
  { id: 'ORD-1064', date: '2026-11-24', customer: 'Noah Kim', product: 'Drift Backpack', channel: 'online', team: 'Liam O’Connor', amount: 840, status: 'pending' },
  { id: 'ORD-1065', date: '2026-11-25', customer: 'Ella Marsh', product: 'Aurora Wireless Headphones', channel: 'online', team: 'Maya Chen', amount: 2100, status: 'paid' },
  { id: 'ORD-1066', date: '2026-11-25', customer: 'Adam Doyle', product: 'Nimbus Laptop Stand', channel: 'instore', team: 'Omar Haddad', amount: 1180, status: 'shipped' },
  { id: 'ORD-1067', date: '2026-11-26', customer: 'Ruby Chen', product: 'Halo Smart Watch', channel: 'marketplace', team: 'Sofia Reyes', amount: 1990, status: 'paid' },
  { id: 'ORD-1068', date: '2026-11-26', customer: 'Finn Gallagher', product: 'Lumen Desk Lamp', channel: 'online', team: 'Liam O’Connor', amount: 1050, status: 'pending' },
]

export const TEAM = ['Maya Chen', 'Omar Haddad', 'Sofia Reyes', 'Liam O’Connor']

export const CHANNELS: { id: Channel; label: string }[] = [
  { id: 'online', label: 'Online' },
  { id: 'instore', label: 'In-store' },
  { id: 'marketplace', label: 'Marketplace' },
]

export const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  pending: 'paid',
  paid: 'shipped',
  shipped: null,
}
