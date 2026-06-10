export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string; // Format: YYYY-MM-DD
  createdAt: string; // ISO string string
}

export interface BudgetStats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expenseByCategory: { [category: string]: number };
  incomeByCategory: { [category: string]: number };
}

export const TRANSACTION_CATEGORIES = {
  expense: [
    { value: 'food', label: '餐飲食品', icon: 'Utensils' },
    { value: 'transport', label: '交通出行', icon: 'Car' },
    { value: 'entertainment', label: '休閒娛樂', icon: 'Gamepad2' },
    { value: 'shopping', label: '購物消費', icon: 'ShoppingBag' },
    { value: 'utilities', label: '居住水電', icon: 'Home' },
    { value: 'medical', label: '醫療保健', icon: 'HeartPulse' },
    { value: 'education', label: '學習教育', icon: 'BookOpen' },
    { value: 'others_exp', label: '其他支出', icon: 'MoreHorizontal' },
  ],
  income: [
    { value: 'salary', label: '薪資收入', icon: 'Briefcase' },
    { value: 'investment', label: '投資回報', icon: 'TrendingUp' },
    { value: 'parttime', label: '兼職外快', icon: 'Sparkles' },
    { value: 'allowance', label: '生活補貼', icon: 'Gift' },
    { value: 'others_inc', label: '其他收入', icon: 'Coins' },
  ]
};

export type ActiveTab = 'dashboard' | 'records' | 'insights';
