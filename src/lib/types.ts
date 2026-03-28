export type Category =
  | 'food'
  | 'travel'
  | 'rent'
  | 'entertainment'
  | 'shopping'
  | 'utilities'
  | 'health'
  | 'other';

export const CATEGORY_CONFIG: Record<Category, { label: string; emoji: string; color: string }> = {
  food: { label: 'Food', emoji: '🍕', color: '#f97316' },
  travel: { label: 'Travel', emoji: '✈️', color: '#3b82f6' },
  rent: { label: 'Rent', emoji: '🏠', color: '#8b5cf6' },
  entertainment: { label: 'Entertainment', emoji: '🎮', color: '#ec4899' },
  shopping: { label: 'Shopping', emoji: '🛍️', color: '#14b8a6' },
  utilities: { label: 'Utilities', emoji: '💡', color: '#eab308' },
  health: { label: 'Health', emoji: '🏥', color: '#22c55e' },
  other: { label: 'Other', emoji: '📦', color: '#6b7280' },
};

export interface Member {
  id: string;
  name: string;
  avatar?: string;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
  createdAt: number;
  currency: string;
}

export interface ExpenseSplit {
  memberId: string;
  amount: number;
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidBy: string; // member id
  splitType: 'equal' | 'custom' | 'percentage';
  splits: ExpenseSplit[];
  category: Category;
  createdAt: number;
  date: any; // Firebase Timestamp
}

export interface Settlement {
  id: string;
  groupId: string;
  fromUserId: string; // member id owing
  toUserId: string;   // member id owed
  amount: number;
  settledAt: any;     // Firebase Timestamp
  expenseIds: string[];
}

export interface BalanceSummary {
  memberId: string;
  balance: number; // positive = is owed, negative = owes
}
