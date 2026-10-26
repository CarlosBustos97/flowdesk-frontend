export type AppRouteName =
  | 'login'
  | 'home'
  | 'tickets'
  | 'customers'
  | 'projects'
  | 'users'
  | 'categories'
  | 'sla'
  | 'workflows'
  | 'reports'
  | 'audit'
  | 'apiKeys'
  | 'notifications'
  | 'profile'
  | 'notFound'

export type NavGroupId = 'work' | 'organization' | 'service' | 'analysis' | 'access'

export type NavEntry = {
  name: AppRouteName
  group: NavGroupId
}

export const navEntries: NavEntry[] = [
  { name: 'home', group: 'work' },
  { name: 'tickets', group: 'work' },
  { name: 'notifications', group: 'work' },
  { name: 'customers', group: 'organization' },
  { name: 'projects', group: 'organization' },
  { name: 'users', group: 'organization' },
  { name: 'categories', group: 'organization' },
  { name: 'sla', group: 'service' },
  { name: 'workflows', group: 'service' },
  { name: 'reports', group: 'analysis' },
  { name: 'audit', group: 'analysis' },
  { name: 'apiKeys', group: 'access' },
]

export const navGroupOrder: NavGroupId[] = [
  'work',
  'organization',
  'service',
  'analysis',
  'access',
]
