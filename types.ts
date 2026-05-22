
export enum PTOType {
  VACATION = 'Vacation',
  PERSONAL = 'Personal',
  SICK = 'Sick'
}

export enum PTOStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  DENIED = 'Denied'
}

export enum PTODuration {
  FULL = 'Full Day',
  HALF_AM = 'Half Day (AM)',
  HALF_PM = 'Half Day (PM)'
}

export interface Organization {
  id: string;
  name: string;
  domain: string;
  adminId: string;
  createdAt: string;
  subscriptionActive: boolean;
  globalLimits: {
    [key in PTOType]: number;
  };
  anniversaryRule?: {
    bonusDaysPerYear: number;
    enabled: boolean;
  };
}

export interface AuthorizedUser {
  email: string;
  name: string;
  orgId: string;
  startDate?: string;
}

export interface User {
  id: string;
  orgId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'EMPLOYEE';
  startDate: string; // ISO String
  customLimits?: {
    [key in PTOType]?: number;
  };
  balances: {
    [key in PTOType]: number;
  };
}

export interface PTORequest {
  id: string;
  orgId: string;
  userId: string;
  userEmail: string;
  userName: string;
  type: PTOType;
  startDate: string;
  endDate: string;
  duration: PTODuration;
  reason: string;
  backup1Email: string;
  backup2Email: string;
  status: PTOStatus;
  createdAt: string;
  adminNote?: string;
  daysRequested: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
