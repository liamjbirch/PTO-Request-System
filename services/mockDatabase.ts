
import { User, PTORequest, PTOStatus, PTOType, Organization, AuthorizedUser } from '../types';
import { ANNUAL_LIMITS } from '../constants';

const DB_KEYS = {
  USERS: 'pto_portal_users_v2',
  REQUESTS: 'pto_portal_requests_v2',
  ORGS: 'pto_portal_orgs_v2',
  AUTH_LIST: 'pto_portal_auth_list_v2'
};

class MockDatabase {
  private static get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private static set<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // --- Organization Methods ---

  static getOrganizations(): Organization[] {
    return this.get<Organization>(DB_KEYS.ORGS);
  }

  static getOrgByDomain(domain: string): Organization | undefined {
    return this.getOrganizations().find(o => o.domain.toLowerCase() === domain.toLowerCase());
  }

  static getOrgById(id: string): Organization | undefined {
    return this.getOrganizations().find(o => o.id === id);
  }

  static createOrganization(orgName: string, adminEmail: string): Organization {
    const orgs = this.getOrganizations();
    const domain = adminEmail.split('@')[1];
    
    const newOrg: Organization = {
      id: crypto.randomUUID(),
      name: orgName,
      domain: domain.toLowerCase(),
      adminId: '',
      createdAt: new Date().toISOString(),
      subscriptionActive: true,
      globalLimits: { ...ANNUAL_LIMITS },
      anniversaryRule: { bonusDaysPerYear: 0, enabled: false }
    };

    orgs.push(newOrg);
    this.set(DB_KEYS.ORGS, orgs);
    return newOrg;
  }

  static updateOrgSettings(orgId: string, updates: Partial<Organization>): void {
    const orgs = this.getOrganizations();
    const index = orgs.findIndex(o => o.id === orgId);
    if (index !== -1) {
      orgs[index] = { ...orgs[index], ...updates };
      this.set(DB_KEYS.ORGS, orgs);
    }
  }

  // --- Authorization Methods ---

  static getAuthorizedUsers(orgId: string): AuthorizedUser[] {
    return this.get<AuthorizedUser>(DB_KEYS.AUTH_LIST).filter(au => au.orgId === orgId);
  }

  static authorizeUser(orgId: string, name: string, email: string, startDate?: string): void {
    const list = this.get<AuthorizedUser>(DB_KEYS.AUTH_LIST);
    const index = list.findIndex(au => au.email.toLowerCase() === email.toLowerCase());
    if (index === -1) {
      list.push({ orgId, name, email: email.toLowerCase(), startDate });
    } else {
      list[index] = { ...list[index], name, startDate };
    }
    this.set(DB_KEYS.AUTH_LIST, list);
  }

  static isUserAuthorized(email: string): boolean {
    const list = this.get<AuthorizedUser>(DB_KEYS.AUTH_LIST);
    return list.some(au => au.email.toLowerCase() === email.toLowerCase());
  }

  // --- User Methods ---

  static getUsers(): User[] {
    return this.get<User>(DB_KEYS.USERS);
  }

  static getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static createUser(user: Omit<User, 'id' | 'balances' | 'startDate'>): User {
    const users = this.getUsers();
    const authList = this.get<AuthorizedUser>(DB_KEYS.AUTH_LIST);
    const authUser = authList.find(au => au.email.toLowerCase() === user.email.toLowerCase());
    
    const newUser: User = {
      ...user,
      id: crypto.randomUUID(),
      startDate: authUser?.startDate || new Date().toISOString(),
      balances: { ...ANNUAL_LIMITS }
    };

    users.push(newUser);
    this.set(DB_KEYS.USERS, users);

    const orgs = this.getOrganizations();
    const orgIndex = orgs.findIndex(o => o.id === user.orgId);
    if (orgIndex !== -1 && !orgs[orgIndex].adminId) {
      orgs[orgIndex].adminId = newUser.id;
      this.set(DB_KEYS.ORGS, orgs);
    }

    return newUser;
  }

  static updateUser(userId: string, updates: Partial<User>): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      this.set(DB_KEYS.USERS, users);
    }
  }

  static calculateAllowance(user: User, org: Organization): { [key in PTOType]: number } {
    const baseAllowance = { ...org.globalLimits };
    
    // Override with custom limits if present
    if (user.customLimits) {
      Object.keys(user.customLimits).forEach((key) => {
        const type = key as PTOType;
        const val = user.customLimits![type];
        if (val !== undefined) {
          baseAllowance[type] = val;
        }
      });
    }

    // Add anniversary bonus
    if (org.anniversaryRule?.enabled && org.anniversaryRule.bonusDaysPerYear > 0) {
      const start = new Date(user.startDate);
      const now = new Date();
      let years = now.getFullYear() - start.getFullYear();
      const m = now.getMonth() - start.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < start.getDate())) {
        years--;
      }
      const bonus = Math.max(0, years * org.anniversaryRule.bonusDaysPerYear);
      baseAllowance[PTOType.VACATION] += bonus;
    }

    return baseAllowance;
  }

  // --- Request Methods ---

  static getRequests(): PTORequest[] {
    return this.get<PTORequest>(DB_KEYS.REQUESTS);
  }

  static getOrgRequests(orgId: string): PTORequest[] {
    return this.getRequests().filter(r => r.orgId === orgId);
  }

  static getUserRequests(userId: string): PTORequest[] {
    return this.getRequests().filter(r => r.userId === userId);
  }

  static createRequest(request: Omit<PTORequest, 'id' | 'status' | 'createdAt'>): PTORequest {
    const requests = this.getRequests();
    const newRequest: PTORequest = {
      ...request,
      id: crypto.randomUUID(),
      status: PTOStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    requests.push(newRequest);
    this.set(DB_KEYS.REQUESTS, requests);
    return newRequest;
  }

  static updateRequestStatus(requestId: string, status: PTOStatus, adminNote?: string): void {
    const requests = this.getRequests();
    const index = requests.findIndex(r => r.id === requestId);
    if (index === -1) return;

    const request = requests[index];
    
    if (status === PTOStatus.APPROVED && request.status !== PTOStatus.APPROVED) {
      this.deductBalance(request.userId, request.type, request.daysRequested);
    }
    
    if (status === PTOStatus.DENIED && request.status === PTOStatus.APPROVED) {
      this.deductBalance(request.userId, request.type, -request.daysRequested);
    }

    request.status = status;
    request.adminNote = adminNote;
    this.set(DB_KEYS.REQUESTS, requests);
  }

  private static deductBalance(userId: string, type: PTOType, amount: number): void {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return;

    users[userIndex].balances[type] -= amount;
    this.set(DB_KEYS.USERS, users);
  }
}

export default MockDatabase;
