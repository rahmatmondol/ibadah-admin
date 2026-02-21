export interface Plan {
  id?: string;
  _id?: string;
  planId: string;
  name: string;
  description: string;
  price: number;
  period: 'month' | 'year' | 'one_time';
  features: string[] | string; // API might return JSON string
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Subscription {
  id?: string;
  _id?: string;
  userId: string;
  user?: {
    id?: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  planId: string;
  plan?: Plan;
  status: 'active' | 'cancelled' | 'expired' | 'pending';
  startDate: string;
  endDate: string | null;
  paymentMethod?: string;
  transactionId?: string | null;
  autoRenew: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  userId: string;
  user?: {
    name: string;
    email: string;
  };
  subscriptionId?: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  paymentMethod: string;
  metadata?: string;
  createdAt: string;
}

export interface SubscriptionStats {
  totalSubscriptions: number;
  activeSubscriptions: number;
  totalRevenue: number;
}
