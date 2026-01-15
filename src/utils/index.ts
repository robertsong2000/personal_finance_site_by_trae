import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import CryptoJS from 'crypto-js';

// 生成唯一ID
export const generateId = (): string => {
  return uuidv4();
};

// 格式化日期
export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

// 获取当前月份的第一天
export const getMonthStart = (date: Date | string = new Date()): Date => {
  return dayjs(date).startOf('month').toDate();
};

// 获取当前月份的最后一天
export const getMonthEnd = (date: Date | string = new Date()): Date => {
  return dayjs(date).endOf('month').toDate();
};

// 加密密码
export const encryptPassword = (password: string): string => {
  return CryptoJS.SHA256(password).toString();
};

// 验证密码
export const validatePassword = (password: string, encryptedPassword: string): boolean => {
  return encryptPassword(password) === encryptedPassword;
};

// 格式化金额
export const formatAmount = (amount: number, currency: string = '¥'): string => {
  return `${currency}${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

// 计算预算使用百分比
export const calculateBudgetPercentage = (spent: number, budget: number): number => {
  if (budget === 0) return 0;
  const percentage = (spent / budget) * 100;
  return Math.min(percentage, 100);
};

// 生成随机颜色
export const generateRandomColor = (): string => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};
