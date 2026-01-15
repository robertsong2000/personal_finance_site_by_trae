import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types';
import { encryptPassword, generateId } from '../utils';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  resetPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 从本地存储加载用户信息
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
      setIsAuthenticated(true);
    }
  }, []);

  // 注册功能
  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    try {
      // 检查邮箱是否已存在
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      if (users.some((u: User) => u.email === email)) {
        return false;
      }

      // 创建新用户
      const newUser: User = {
        id: generateId(),
        username,
        email,
        password: encryptPassword(password),
        createdAt: new Date()
      };

      // 保存用户到本地存储
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      return true;
    } catch (error) {
      console.error('注册失败:', error);
      return false;
    }
  };

  // 登录功能
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // 从本地存储获取用户
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = users.find((u: User) => u.email === email && u.password === encryptPassword(password));
      
      if (foundUser) {
        // 生成简单的token（实际项目中应该使用JWT）
        const newToken = generateId();
        
        // 保存到本地存储
        localStorage.setItem('user', JSON.stringify(foundUser));
        localStorage.setItem('token', newToken);
        
        // 更新状态
        setUser(foundUser);
        setToken(newToken);
        setIsAuthenticated(true);
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('登录失败:', error);
      return false;
    }
  };

  // 登出功能
  const logout = () => {
    // 清除本地存储
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    // 更新状态
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  // 重置密码功能
  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      // 这里应该发送重置密码邮件，现在简化为检查邮箱是否存在
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = users.find((u: User) => u.email === email);
      
      return !!foundUser;
    } catch (error) {
      console.error('重置密码失败:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, register, login, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

// 自定义Hook，方便使用AuthContext
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
