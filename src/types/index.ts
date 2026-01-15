// 用户类型
export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}

// 交易类型
export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
  date: Date;
  createdAt: Date;
}

// 预算类型
export interface Budget {
  id: string;
  category: string;
  amount: number;
  spent: number;
  startDate: Date;
  endDate: Date;
}

// 分类类型
export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
}

// 报表周期类型
export type ReportPeriod = 'week' | 'month' | 'quarter' | 'year';

// 财务健康评分类型
export interface FinancialHealth {
  score: number;
  status: 'excellent' | 'good' | 'fair' | 'poor';
  recommendations: string[];
}

// 认证状态类型
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// 应用状态类型
export interface AppState {
  auth: AuthState;
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
}
