export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  lastPage: number;
}

export interface MembershipStatistics {
  total: number;
  byStatus: Record<string, number>;
}

export interface Person {
  id: string;
  fullName: string;
  preferredName?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  membershipStatus: string;
  createdAt: string;
}

export interface CreatePersonInput {
  fullName: string;
  preferredName?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  birthDate?: string;
  membershipStatus: string;
  dataProcessingConsent: boolean;
  publicDirectory: boolean;
}

export interface Transaction {
  id: string;
  transactionType: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  transactionDate: string;
  amount: string;
  description: string;
  status: string;
  costCenterId: string;
  isSensitive: boolean;
}

export interface ChurchEvent {
  id: string;
  name: string;
  eventScope: string;
  eventType?: string | null;
  startDate: string;
  startTime?: string | null;
  location?: string | null;
  status: string;
}

export interface CreateChurchEventInput {
  name: string;
  eventScope: 'CHURCH' | 'RECANTO';
  eventType?: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  location?: string;
  description?: string;
}

export interface ServiceSchedule {
  id: string;
  title: string;
  scheduleDate: string;
  startTime?: string | null;
  status: string;
}
