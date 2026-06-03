/* eslint-disable @typescript-eslint/no-explicit-any */
export const keys = {
  auth: {
    all: ['auth'] as const,
    session: () => [...keys.auth.all, 'session'] as const,
    profile: () => [...keys.auth.all, 'profile'] as const,
  },
  campaigns: {
    all: ['campaigns'] as const,
    list: (params: any) => [...keys.campaigns.all, 'list', params] as const,
    detail: (id: string) => [...keys.campaigns.all, 'detail', id] as const,
    events: (id: string, params?: any) => [...keys.campaigns.detail(id), 'events', params] as const,
  },
  content: {
    all: ['content'] as const,
    list: (params: any) => [...keys.content.all, 'list', params] as const,
    detail: (id: string) => [...keys.content.all, 'detail', id] as const,
  },
  publishing: {
    all: ['publishing'] as const,
    list: (params: any) => [...keys.publishing.all, 'list', params] as const,
    detail: (id: string) => [...keys.publishing.all, 'detail', id] as const,
    channels: () => [...keys.publishing.all, 'channels'] as const,
    broadcastLists: () => [...keys.publishing.all, 'broadcast-lists'] as const,
  },
  press: {
    all: ['press'] as const,
    releases: (params: any) => [...keys.press.all, 'releases', params] as const,
  },
  agents: {
    all: ['agents'] as const,
    list: (params: any) => [...keys.agents.all, 'list', params] as const,
    detail: (id: string) => [...keys.agents.all, 'detail', id] as const,
    tasks: (params: any) => [...keys.agents.all, 'tasks', params] as const,
    surveys: (params: any) => [...keys.agents.all, 'surveys', params] as const,
  },
  agentTasks: {
    all: ['agent-tasks'] as const,
    list: (params: any) => [...keys.agentTasks.all, 'list', params] as const,
  },
  voters: {
    all: ['voters'] as const,
    list: (params: any) => [...keys.voters.all, 'list', params] as const,
    detail: (id: string) => [...keys.voters.all, 'detail', id] as const,
    export: (params: any) => [...keys.voters.all, 'export', params] as const,
  },
  analytics: {
    all: ['analytics'] as const,
    overview: (params?: any) => [...keys.analytics.all, 'overview', params] as const,
    channels: (params: any) => [...keys.analytics.all, 'channels', params] as const,
    voters: () => [...keys.analytics.all, 'voters'] as const,
    agents: (params?: any) => [...keys.analytics.all, 'agents', params] as const,
    booth: (boothNumber?: string) => [...keys.analytics.all, 'booth', boothNumber] as const,
    voterDetail: (id: string) => [...keys.analytics.all, 'voter-detail', id] as const,
    topContent: (params: any) => [...keys.analytics.all, 'top-content', params] as const,
    campaign: (id: string) => [...keys.analytics.all, 'campaign', id] as const,
    campaignTopAgents: (id: string, limit: number) => [...keys.analytics.all, 'campaign-top-agents', id, limit] as const,
  },
  billing: {
    all: ['billing'] as const,
    subscription: () => [...keys.billing.all, 'subscription'] as const,
    aiCredits: () => [...keys.billing.all, 'ai-credits'] as const,
    plans: () => [...keys.billing.all, 'plans'] as const,
    planFeatures: () => [...keys.billing.all, 'plan-features'] as const,
    invoices: (page: number) => [...keys.billing.all, 'invoices', page] as const,
    aiLogs: (params: any) => [...keys.billing.all, 'ai-logs', params] as const,
    addons: (page: number) => [...keys.billing.all, 'addons', page] as const,
  },
  team: {
    all: ['team'] as const,
    list: (params: any) => [...keys.team.all, 'list', params] as const,
  },
  settings: {
    all: ['settings'] as const,
    profile: () => [...keys.settings.all, 'profile'] as const,
    team: () => [...keys.settings.all, 'team'] as const,
    audit: (page: number) => [...keys.settings.all, 'audit', page] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: (page: number) => [...keys.notifications.all, 'list', page] as const,
    unread: () => [...keys.notifications.all, 'unread'] as const,
  },
  admin: {
    all: ['admin'] as const,
    stats: () => [...keys.admin.all, 'stats'] as const,
    candidates: () => ({
      all: [...keys.admin.all, 'candidates'] as const,
      list: (params: any) => [...keys.admin.all, 'candidates', 'list', params] as const,
    }),
    kyc: () => ({
      all: [...keys.admin.all, 'kyc'] as const,
      list: (params: any) => [...keys.admin.all, 'kyc', 'list', params] as const,
      documents: (userId: string) => [...keys.admin.all, 'kyc', 'documents', userId] as const,
    }),
    moderation: () => ({
      all: [...keys.admin.all, 'moderation'] as const,
      list: (params: any) => [...keys.admin.all, 'moderation', 'list', params] as const,
    }),
    featureFlags: () => [...keys.admin.all, 'feature-flags'] as const,
    planFeatures: () => [...keys.admin.all, 'plan-features'] as const,
  },
};