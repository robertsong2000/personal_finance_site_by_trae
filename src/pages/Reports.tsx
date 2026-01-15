import React, { useState, useEffect } from 'react';
import { 
  Card, Select, DatePicker, Button, Table, Row, Col, 
  Tabs, message
} from 'antd';
import {
  DownloadOutlined, FileTextOutlined, LineChartOutlined, PieChartOutlined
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
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { useFinance } from '../contexts/FinanceContext';
import type { Transaction, ReportPeriod } from '../types';
import { formatDate, formatAmount } from '../utils';
import dayjs from 'dayjs';
import Papa from 'papaparse';
import { jsPDF } from 'jspdf';

const { Option } = Select;
const { RangePicker } = DatePicker;

const Reports: React.FC = () => {
  const { transactions } = useFinance();
  
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>('month');
  const [customDateRange, setCustomDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [summaryData, setSummaryData] = useState<any>({
    income: 0,
    expense: 0,
    balance: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [pieData, setPieData] = useState<any[]>([]);
  const [barData, setBarData] = useState<any[]>([]);

  // 初始化报表数据
  useEffect(() => {
    generateReport();
  }, [reportPeriod, customDateRange, transactions]);

  // 生成报表数据
  const generateReport = () => {
    let startDate: Date;
    let endDate: Date = new Date();

    // 根据所选周期设置日期范围
    if (customDateRange[0] && customDateRange[1]) {
      startDate = customDateRange[0].startOf('day').toDate();
      endDate = customDateRange[1].endOf('day').toDate();
    } else {
      switch (reportPeriod) {
        case 'week':
          startDate = dayjs().subtract(7, 'day').startOf('day').toDate();
          break;
        case 'month':
          startDate = dayjs().subtract(1, 'month').startOf('day').toDate();
          break;
        case 'quarter':
          startDate = dayjs().subtract(3, 'month').startOf('day').toDate();
          break;
        case 'year':
          startDate = dayjs().subtract(1, 'year').startOf('day').toDate();
          break;
        default:
          startDate = dayjs().subtract(1, 'month').startOf('day').toDate();
      }
    }

    // 过滤交易
    const filtered = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate >= startDate && transactionDate <= endDate;
    });

    setFilteredTransactions(filtered);

    // 计算汇总数据
    const income = filtered
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = filtered
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    setSummaryData({
      income,
      expense,
      balance: income - expense
    });

    // 生成图表数据
    generateChartData(filtered, startDate, endDate, reportPeriod);
    generatePieData(filtered);
    generateBarData(filtered);
  };

  // 生成折线图数据
  const generateChartData = (transactions: Transaction[], startDate: Date, endDate: Date, period: ReportPeriod) => {
    const data: any[] = [];
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const interval = period === 'year' ? 30 : period === 'quarter' ? 7 : 1;

    for (let i = 0; i <= days; i += interval) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dayTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.toDateString() === date.toDateString();
      });

      const dayIncome = dayTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const dayExpense = dayTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      data.push({
        date: formatDate(date, 'MM-DD'),
        income: dayIncome,
        expense: dayExpense
      });
    }

    setChartData(data);
  };

  // 生成饼图数据（支出分类）
  const generatePieData = (transactions: Transaction[]) => {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const categoryMap: any = {};

    expenseTransactions.forEach(t => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = 0;
      }
      categoryMap[t.category] += t.amount;
    });

    const data = Object.entries(categoryMap).map(([category, amount]) => ({
      name: category,
      value: amount
    }));

    setPieData(data);
  };

  // 生成柱状图数据（收入分类）
  const generateBarData = (transactions: Transaction[]) => {
    const incomeTransactions = transactions.filter(t => t.type === 'income');
    const categoryMap: any = {};

    incomeTransactions.forEach(t => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = 0;
      }
      categoryMap[t.category] += t.amount;
    });

    const data = Object.entries(categoryMap).map(([category, amount]) => ({
      name: category,
      income: amount
    }));

    setBarData(data);
  };

  // 表格列配置
  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      render: (date: Date) => formatDate(date)
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description'
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category'
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <span style={{ color: type === 'income' ? '#52c41a' : '#ff4d4f' }}>
          {type === 'income' ? '收入' : '支出'}
        </span>
      )
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number, record: Transaction) => (
        <span style={{ 
          color: record.type === 'income' ? '#52c41a' : '#ff4d4f',
          fontWeight: 'bold'
        }}>
          {record.type === 'income' ? '+' : '-'}{formatAmount(amount)}
        </span>
      )
    }
  ];

  // 导出CSV
  const exportToCSV = () => {
    const csvData = filteredTransactions.map(t => ({
      日期: formatDate(t.date),
      描述: t.description,
      分类: t.category,
      类型: t.type === 'income' ? '收入' : '支出',
      金额: t.amount
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `财务报表_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('CSV导出成功');
  };

  // 导出PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 20;

    // 添加标题
    doc.setFontSize(18);
    doc.text('财务报表', pageWidth / 2, y, { align: 'center' });
    y += 10;

    // 添加日期范围
    doc.setFontSize(12);
    const startDateStr = customDateRange[0] ? formatDate(customDateRange[0].toDate()) : formatDate(new Date(new Date().setMonth(new Date().getMonth() - 1)));
    const endDateStr = customDateRange[1] ? formatDate(customDateRange[1].toDate()) : formatDate(new Date());
    doc.text(`日期范围: ${startDateStr} 至 ${endDateStr}`, pageWidth / 2, y, { align: 'center' });
    y += 15;

    // 添加汇总数据
    doc.setFontSize(14);
    doc.text('汇总数据', 20, y);
    y += 10;
    doc.setFontSize(12);
    doc.text(`总收入: ${formatAmount(summaryData.income)}`, 20, y);
    y += 7;
    doc.text(`总支出: ${formatAmount(summaryData.expense)}`, 20, y);
    y += 7;
    doc.text(`结余: ${formatAmount(summaryData.balance)}`, 20, y);
    y += 15;

    // 添加交易记录标题
    doc.setFontSize(14);
    doc.text('交易记录', 20, y);
    y += 10;

    // 添加表头
    doc.setFontSize(10);
    const headers = ['日期', '描述', '分类', '类型', '金额'];
    const colWidths = [35, 60, 30, 20, 35];
    let x = 20;
    headers.forEach((header, index) => {
      doc.text(header, x, y);
      x += colWidths[index];
    });
    y += 7;

    // 添加交易数据
    filteredTransactions.slice(0, 30).forEach((transaction) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }
      x = 20;
      const rowData = [
        formatDate(transaction.date),
        transaction.description,
        transaction.category,
        transaction.type === 'income' ? '收入' : '支出',
        `${transaction.type === 'income' ? '+' : '-'}` + formatAmount(transaction.amount)
      ];
      rowData.forEach((data, index) => {
        doc.text(data, x, y);
        x += colWidths[index];
      });
      y += 7;
    });

    // 保存PDF
    doc.save(`财务报表_${formatDate(new Date(), 'YYYY-MM-DD')}.pdf`);
    message.success('PDF导出成功');
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>财务报表</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button 
            icon={<DownloadOutlined />} 
            onClick={exportToCSV}
            style={{ marginRight: 10 }}
          >
            导出CSV
          </Button>
          <Button 
            type="primary" 
            icon={<DownloadOutlined />} 
            onClick={exportToPDF}
          >
            导出PDF
          </Button>
        </div>
      </div>

      {/* 报表配置 */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span>报表周期:</span>
            <Select
              value={reportPeriod}
              onChange={(value) => setReportPeriod(value as ReportPeriod)}
              style={{ width: 120 }}
            >
              <Option value="week">周</Option>
              <Option value="month">月</Option>
              <Option value="quarter">季度</Option>
              <Option value="year">年</Option>
            </Select>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span>自定义日期:</span>
            <RangePicker
              value={customDateRange}
              onChange={(dates) => setCustomDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
              style={{ width: 300 }}
              placeholder={['开始日期', '结束日期']}
            />
          </div>
          
          <Button 
            type="primary" 
            onClick={() => {
              setCustomDateRange([null, null]);
              setReportPeriod('month');
            }}
          >
            重置
          </Button>
        </div>
      </Card>

      {/* 汇总数据 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: '#52c41a', marginBottom: 10 }}>总收入</h3>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>{formatAmount(summaryData.income)}</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: '#ff4d4f', marginBottom: 10 }}>总支出</h3>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>{formatAmount(summaryData.expense)}</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: summaryData.balance >= 0 ? '#52c41a' : '#ff4d4f', marginBottom: 10 }}>结余</h3>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>{formatAmount(summaryData.balance)}</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 图表和数据标签页 */}
      <Tabs 
        defaultActiveKey="1"
        items={[
          {
            key: '1',
            label: <span><LineChartOutlined /> 趋势分析</span>,
            children: (
              <Card title="收支趋势" style={{ marginBottom: 20 }}>
                <ResponsiveContainer width="100%" height={400}>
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
            )
          },
          {
            key: '2',
            label: <span><PieChartOutlined /> 分类分析</span>,
            children: (
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card title="支出分类">
                    <ResponsiveContainer width="100%" height={400}>
                      <RePieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={150}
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
                <Col xs={24} lg={12}>
                  <Card title="收入分类">
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={barData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`${value}元`, '金额']} />
                        <Legend />
                        <Bar dataKey="income" fill="#52c41a" name="收入" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            )
          },
          {
            key: '3',
            label: <span><FileTextOutlined /> 交易明细</span>,
            children: (
              <Card>
                <Table 
                  columns={columns} 
                  dataSource={filteredTransactions} 
                  rowKey="id"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50', '100']
                  }}
                  locale={{
                    emptyText: '暂无交易记录'
                  }}
                />
              </Card>
            )
          }
        ]}
      />

    </div>
  );
};

export default Reports;
