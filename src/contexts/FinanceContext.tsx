import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Transaction, Budget, Category } from '../types';
import { generateId, getMonthStart, getMonthEnd } from '../utils';

interface FinanceContextType {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (transactions: Omit<Transaction, 'id' | 'createdAt'>[]) => void;
  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  getTransactionsByPeriod: (startDate: Date, endDate: Date) => Transaction[];
  getBudgetProgress: (category: string) => { spent: number; budget: number; percentage: number };
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

// 初始分类
const initialCategories: Category[] = [
  { id: '1', name: '工资', type: 'income' },
  { id: '2', name: '奖金', type: 'income' },
  { id: '3', name: '投资收益', type: 'income' },
  { id: '4', name: '餐饮', type: 'expense' },
  { id: '5', name: '交通', type: 'expense' },
  { id: '6', name: '购物', type: 'expense' },
  { id: '7', name: '房租', type: 'expense' },
  { id: '8', name: '水电费', type: 'expense' },
  { id: '9', name: '娱乐', type: 'expense' },
  { id: '10', name: '医疗', type: 'expense' },
];

export const FinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  // 从本地存储加载数据
  useEffect(() => {
    const storedTransactions = localStorage.getItem('transactions');
    const storedBudgets = localStorage.getItem('budgets');
    const storedCategories = localStorage.getItem('categories');
    
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions));
    }
    
    if (storedBudgets) {
      setBudgets(JSON.parse(storedBudgets));
    }
    
    if (storedCategories) {
      setCategories(JSON.parse(storedCategories));
    }
  }, []);

  // 保存数据到本地存储
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  // 添加交易
  const addTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
      createdAt: new Date()
    };
    setTransactions([...transactions, newTransaction]);
  };

  // 更新交易
  const updateTransaction = (id: string, transaction: Partial<Transaction>) => {
    setTransactions(transactions.map(t => 
      t.id === id ? { ...t, ...transaction } : t
    ));
  };

  // 删除交易
  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // 导入交易
  const importTransactions = (importedTransactions: Omit<Transaction, 'id' | 'createdAt'>[]) => {
    const newTransactions = importedTransactions.map(t => ({
      ...t,
      id: generateId(),
      createdAt: new Date()
    }));
    setTransactions([...transactions, ...newTransactions]);
  };

  // 添加预算
  const addBudget = (budget: Omit<Budget, 'id' | 'spent'>) => {
    const newBudget: Budget = {
      ...budget,
      id: generateId(),
      spent: 0
    };
    setBudgets([...budgets, newBudget]);
  };

  // 更新预算
  const updateBudget = (id: string, budget: Partial<Budget>) => {
    setBudgets(budgets.map(b => 
      b.id === id ? { ...b, ...budget } : b
    ));
  };

  // 删除预算
  const deleteBudget = (id: string) => {
    setBudgets(budgets.filter(b => b.id !== id));
  };

  // 添加分类
  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...category,
      id: generateId()
    };
    setCategories([...categories, newCategory]);
  };

  // 更新分类
  const updateCategory = (id: string, category: Partial<Category>) => {
    setCategories(categories.map(c => 
      c.id === id ? { ...c, ...category } : c
    ));
  };

  // 删除分类
  const deleteCategory = (id: string) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  // 按时间段获取交易
  const getTransactionsByPeriod = (startDate: Date, endDate: Date): Transaction[] => {
    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate >= startDate && transactionDate <= endDate;
    });
  };

  // 获取预算进度
  const getBudgetProgress = (category: string) => {
    const currentBudget = budgets.find(b => 
      b.category === category && 
      new Date() >= new Date(b.startDate) && 
      new Date() <= new Date(b.endDate)
    );
    
    const budgetAmount = currentBudget?.amount || 0;
    
    const spent = transactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return t.category === category && 
               t.type === 'expense' &&
               transactionDate >= getMonthStart() &&
               transactionDate <= getMonthEnd();
      })
      .reduce((sum, t) => sum + t.amount, 0);
    
    const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;
    
    return { spent, budget: budgetAmount, percentage: Math.min(percentage, 100) };
  };

  return (
    <FinanceContext.Provider value={{
      transactions,
      budgets,
      categories,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      importTransactions,
      addBudget,
      updateBudget,
      deleteBudget,
      addCategory,
      updateCategory,
      deleteCategory,
      getTransactionsByPeriod,
      getBudgetProgress
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

// 自定义Hook，方便使用FinanceContext
export const useFinance = (): FinanceContextType => {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
