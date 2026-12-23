export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    leadershipAccess: () =>
      [...queryKeys.auth.all, 'leadership-access'] as const,
  },
  membership: {
    all: ['membership'] as const,
    statistics: () => [...queryKeys.membership.all, 'statistics'] as const,
    persons: (page: number, search: string) =>
      [...queryKeys.membership.all, 'persons', { page, search }] as const,
    person: (id: string) =>
      [...queryKeys.membership.all, 'person', id] as const,
  },
  finance: {
    all: ['finance'] as const,
    summary: (year: number) =>
      [...queryKeys.finance.all, 'summary', { year }] as const,
    recentTransactions: () =>
      [...queryKeys.finance.all, 'recent-transactions'] as const,
  },
  events: {
    all: ['events'] as const,
    list: () => [...queryKeys.events.all, 'list'] as const,
    event: (id: string) => [...queryKeys.events.all, 'event', id] as const,
  },
  schedules: {
    all: ['schedules'] as const,
    list: (date: string) =>
      [...queryKeys.schedules.all, 'list', { date }] as const,
  },
  governance: {
    all: ['governance'] as const,
    activeLeadershipRoles: () =>
      [...queryKeys.governance.all, 'active-leadership-roles'] as const,
  },
};
