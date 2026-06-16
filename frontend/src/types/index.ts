export interface User {
  id: number;
  name: string;
  email: string;
  role: 'borrower' | 'lender' | 'admin';
  credit_score?: number;
  total_borrowed?: number;
  total_lent?: number;
}

export interface Loan {
  id: number;
  borrower_id: number;
  borrower_name?: string;
  amount: number;
  purpose: string;
  tenure_months: number;
  interest_rate: number;
  emi: number;
  status: 'pending' | 'approved' | 'rejected' | 'funded' | 'active' | 'completed' | 'defaulted';
  risk_level: 'low' | 'medium' | 'high';
  ml_score?: number;
  description?: string;
  created_at: string;
  repayments?: Repayment[];
}

export interface Repayment {
  id: number;
  loan_id: number;
  installment_no: number;
  amount: number;
  due_date: string;
  paid_date?: string;
  status: 'pending' | 'paid' | 'overdue';
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalLoans?: number;
  totalVolume?: number;
  pendingApprovals?: number;
  totalUsers?: number;
  byStatus?: { status: string; count: number }[];
  byRisk?: { risk_level: string; count: number }[];
  recentLoans?: Loan[];
  myLoans?: number;
  totalBorrowed?: number;
  activeLoans?: number;
  pendingEMI?: number;
  pendingEMIAmount?: number;
  loansForunded?: number;
  totalLent?: number;
  availableLoans?: number;
  myFunding?: any[];
}
