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

export type MembershipStatus =
  | 'VISITOR'
  | 'CONGREGANT'
  | 'NON_COMMUNING'
  | 'COMMUNING'
  | 'INACTIVE'
  | 'TRANSFERRED'
  | 'EXCLUDED'
  | 'DECEASED';

export interface Person {
  id: string;
  fullName: string;
  preferredName?: string | null;
  birthDate?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  membershipStatus: MembershipStatus;
  dataProcessingConsent?: boolean;
  publicDirectory?: boolean;
  createdAt: string;
}

export type MemberEcclesiasticalStatus =
  'MEMBER' | 'DEACON' | 'ELDER' | 'PASTOR';

export interface EcclesiasticalRole {
  id: string;
  personId: string;
  roleType: string;
  startDate: string;
  endDate?: string | null;
  isActive: boolean;
}

export interface ActiveEcclesiasticalRole extends EcclesiasticalRole {
  person: Pick<Person, 'id' | 'fullName' | 'preferredName'>;
}

export interface CreatePersonInput {
  fullName: string;
  preferredName?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  birthDate?: string;
  membershipStatus: MembershipStatus;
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

export interface FinanceMonthlySummary {
  month: number;
  income: string;
  expenses: string;
}

export interface FinanceSummary {
  year: number;
  income: string;
  expenses: string;
  balance: string;
  monthly: FinanceMonthlySummary[];
}

export interface ChurchEvent {
  id: string;
  name: string;
  eventScope: 'CHURCH' | 'RECANTO';
  eventType?: string | null;
  startDate: string;
  endDate?: string | null;
  startTime?: string | null;
  location?: string | null;
  description?: string | null;
  status: string;
}

export interface CreateChurchEventInput {
  name: string;
  eventScope: 'CHURCH' | 'RECANTO';
  eventType?: string | null;
  startDate: string;
  endDate?: string | null;
  startTime?: string | null;
  location?: string | null;
  description?: string | null;
}

export interface ServiceSchedule {
  id: string;
  title: string;
  scheduleDate: string;
  startTime?: string | null;
  status: string;
}
