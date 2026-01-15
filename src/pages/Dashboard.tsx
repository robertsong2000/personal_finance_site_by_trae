import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, List, Tag, Progress } from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
  CreditCardOutlined,
  PieChartOutlined
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts';
import { useFinance } from '../contexts/FinanceContext';
import type { Transaction } from '../types';
import { formatDate, formatAmount } from '../utils';
import dayjs from 'dayjs';

const Dashboard: React.FC = () => {
  const { transactions, budgets, getBudgetProgress } = useFinance();
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [balance, setBalance] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [budgetData, setBudgetData] = useState<any[]>([]);

  // 计算财务数据
  useEffect(() => {
    // 计算本月收支
    const currentMonth = dayjs().month();
    const currentYear = dayjs().year();
    
    const monthlyIncome = transactions
      .filter(t => 
        dayjs(t.date).month() === currentMonth && 
        dayjs(t.date).year() === currentYear && 
        t.type === 'income'
      )
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyExpense = transactions
      .filter(t => 
        dayjs(t.date).month() === currentMonth && 
        dayjs(t.date).year() === currentYear && 
        t.type === 'expense'
      )
      .reduce((sum, t) => sum + t.amount, 0);
    
    setIncome(monthlyIncome);
    setExpense(monthlyExpense);
    setBalance(monthlyIncome - monthlyExpense);
    
    // 获取最近5条交易记录
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    setRecentTransactions(sortedTransactions.slice(0, 5));
    
    // 生成过去7天的收支趋势数据
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day');
      const dayIncome = transactions
        .filter(t => 
          dayjs(t.date).isSame(date, 'day') && 
          t.type === 'income'
        )
        .reduce((sum, t) => sum + t.amount, 0);
      
      const dayExpense = transactions
        .filter(t => 
          dayjs(t.date).isSame(date, 'day') && 
          t.type === 'expense'
        )
        .reduce((sum, t) => sum + t.amount, 0);
      
      last7Days.push({
        date: date.format('MM-DD'),
        income: dayIncome,
        expense: dayExpense
      });
    }
    setChartData(last7Days);
    
    // 生成预算执行情况数据
    const budgetProgressData = budgets.map(budget => {
      const { spent, percentage } = getBudgetProgress(budget.category);
      return {
        category: budget.category,
        spent,
        budget: budget.amount,
        percentage
      };
    });
    setBudgetData(budgetProgressData);
  }, [transactions, budgets, getBudgetProgress]);

  // 预算饼图数据
  const pieData = [
    { name: '已使用', value: expense },
    { name: '剩余', value: Math.max(0, income - expense) }
  ];

  const COLORS = ['#ff4d4f', '#52c41a'];

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>仪表盘</h1>
      
      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="本月收入"
              value={income}
              prefix={<DollarOutlined />}
              styles={{ content: { color: '#52c41a' } }}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="本月支出"
              value={expense}
              prefix={<CreditCardOutlined />}
              styles={{ content: { color: '#ff4d4f' } }}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="本月结余"
              value={balance}
              styles={{ content: { color: balance >= 0 ? '#52c41a' : '#ff4d4f' } }}
              suffix="元"
              prefix={balance >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="预算使用"
              value={income > 0 ? Math.round((expense / income) * 100) : 0}
              prefix={<PieChartOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>
      
      {/* 图表区域 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} lg={12}>
          <Card title="近7天收支趋势">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value}元`, '金额']} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#52c41a" activeDot={{ r: 8 }} name="收入" />
                <Line type="monotone" dataKey="expense" stroke="#ff4d4f" name="支出" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="本月预算执行">
            <ResponsiveContainer width="100%" height={300}>
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}元`, '金额']} />
              </RePieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
      
      {/* 预算进度和最近交易 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="预算执行进度">
            {budgetData.length > 0 ? (
              budgetData.map((budget, index) => (
                <div key={index} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>{budget.category}</span>
                    <span>
                      {formatAmount(budget.spent)} / {formatAmount(budget.budget)}
                    </span>
                  </div>
                  <Progress 
                    percent={Math.round(budget.percentage)} 
                    status={budget.percentage > 80 ? 'exception' : 'active'} 
                  />
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: '#8c8c8c', padding: '20px 0' }}>
                暂无预算数据
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="最近交易">
            {recentTransactions.length > 0 ? (
              <List
                dataSource={recentTransactions}
                renderItem={(transaction) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>{transaction.description}</span>
                          <Tag color={transaction.type === 'income' ? 'green' : 'red'}>
                            {transaction.type === 'income' ? '收入' : '支出'}
                          </Tag>
                        </div>
                      }
                      description={
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                          <span>{transaction.category}</span>
                          <span style={{ color: transaction.type === 'income' ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
                            {transaction.type === 'income' ? '+' : '-'}{formatAmount(transaction.amount)}
                          </span>
                        </div>
                      }
                    />
                    <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: 4 }}>
                      {formatDate(transaction.date)}
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#8c8c8c', padding: '20px 0' }}>
                暂无交易记录
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
