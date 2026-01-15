import React, { useState, useEffect } from 'react';
import {
  Card, Table, Button, Modal, Form, Input, Select, DatePicker, Upload, 
  message, Popconfirm, Tag, InputNumber
} from 'antd';
import {
  PlusOutlined, UploadOutlined, DeleteOutlined, SearchOutlined
} from '@ant-design/icons';
import { useFinance } from '../contexts/FinanceContext';
import type { Transaction } from '../types';
import { formatDate, formatAmount } from '../utils';
import dayjs from 'dayjs';
import Papa from 'papaparse';

const { Option } = Select;
const { RangePicker } = DatePicker;

const Transactions: React.FC = () => {
  const { 
    transactions, 
    categories, 
    addTransaction, 
 
    deleteTransaction, 
    importTransactions 
  } = useFinance();
  
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // 初始化过滤交易
  useEffect(() => {
    filterTransactions();
  }, [transactions, searchText, dateRange, selectedType, selectedCategory]);

  // 过滤交易
  const filterTransactions = () => {
    let result = [...transactions];

    // 按类型过滤
    if (selectedType !== 'all') {
      result = result.filter(t => t.type === selectedType);
    }

    // 按分类过滤
    if (selectedCategory !== 'all') {
      result = result.filter(t => t.category === selectedCategory);
    }

    // 按日期范围过滤
    if (dateRange[0] && dateRange[1]) {
      const startDate = dateRange[0].startOf('day').toDate();
      const endDate = dateRange[1].endOf('day').toDate();
      result = result.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= startDate && transactionDate <= endDate;
      });
    }

    // 按搜索文本过滤
    if (searchText) {
      const searchLower = searchText.toLowerCase();
      result = result.filter(t => 
        t.description.toLowerCase().includes(searchLower) ||
        t.category.toLowerCase().includes(searchLower)
      );
    }

    // 按日期排序
    result.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setFilteredTransactions(result);
  };

  // 显示添加交易模态框
  const showAddModal = () => {
    setIsModalVisible(true);
  };

  // 关闭模态框
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  // 提交表单
  const handleSubmit = (values: any) => {
    try {
      addTransaction({
        ...values,
        date: values.date.toDate(),
        amount: parseFloat(values.amount)
      });
      message.success('交易添加成功');
      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('交易添加失败');
    }
  };

  // 删除交易
  const handleDelete = (id: string) => {
    try {
      deleteTransaction(id);
      message.success('交易删除成功');
    } catch (error) {
      message.error('交易删除失败');
    }
  };

  // 处理文件上传
  const handleFileUpload = (file: File) => {
    Papa.parse(file, {
      header: true,
      complete: (results: any) => {
        try {
          const importedData = results.data.map((row: any) => {
            if (!row.amount || !row.category || !row.type || !row.date) {
              throw new Error('CSV文件格式不正确，缺少必要字段');
            }

            return {
              amount: parseFloat(row.amount),
              category: row.category,
              description: row.description || '',
              type: row.type as 'income' | 'expense',
              date: new Date(row.date)
            };
          });

          importTransactions(importedData);
          message.success(`成功导入 ${importedData.length} 条交易记录`);
        } catch (error) {
          message.error(error instanceof Error ? error.message : '导入失败');
        }
      },
      error: (_: any) => {
        message.error('文件解析失败');
      }
    });

    return false; // 阻止自动上传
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
        <Tag color={type === 'income' ? 'green' : 'red'}>
          {type === 'income' ? '收入' : '支出'}
        </Tag>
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
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Transaction) => (
        <Popconfirm
          title="确定要删除这条记录吗？"
          onConfirm={() => handleDelete(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />}
          >
            删除
          </Button>
        </Popconfirm>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>收支记录</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <Upload
            beforeUpload={handleFileUpload}
            showUploadList={false}
          >
            <Button icon={<UploadOutlined />}>批量导入</Button>
          </Upload>
          <Button type="primary" icon={<PlusOutlined />} onClick={showAddModal}>
            添加交易
          </Button>
        </div>
      </div>

      {/* 过滤条件 */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <SearchOutlined />
            <Input
              placeholder="搜索描述或分类"
              style={{ width: 200 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          
          <Select
            placeholder="选择类型"
            style={{ width: 120 }}
            value={selectedType}
            onChange={setSelectedType}
          >
            <Option value="all">全部</Option>
            <Option value="income">收入</Option>
            <Option value="expense">支出</Option>
          </Select>

          <Select
            placeholder="选择分类"
            style={{ width: 150 }}
            value={selectedCategory}
            onChange={setSelectedCategory}
          >
            <Option value="all">全部分类</Option>
            {categories.map(category => (
              <Option key={category.id} value={category.name}>
                {category.name}
              </Option>
            ))}
          </Select>

          <RangePicker
            style={{ width: 300 }}
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
            placeholder={['开始日期', '结束日期']}
          />

          <Button 
            onClick={() => {
              setSearchText('');
              setDateRange([null, null]);
              setSelectedType('all');
              setSelectedCategory('all');
            }}
          >
            重置筛选
          </Button>
        </div>
      </Card>

      {/* 交易记录表格 */}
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

      {/* 添加交易模态框 */}
      <Modal
        title="添加交易"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="type"
            label="类型"
            rules={[{ required: true, message: '请选择交易类型' }]}
          >
            <Select placeholder="选择交易类型">
              <Option value="income">收入</Option>
              <Option value="expense">支出</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="category"
            label="分类"
            rules={[{ required: true, message: '请选择交易分类' }]}
          >
            <Select placeholder="选择交易分类">
              {categories.map(category => (
                <Option key={category.id} value={category.name}>
                  {category.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="金额"
            rules={[
              { required: true, message: '请输入金额' },
              { type: 'number', message: '请输入有效的数字' },
              { validator: (_, value) => {
                  if (value === undefined || value === null) {
                    return Promise.resolve();
                  }
                  if (value <= 0) {
                    return Promise.reject(new Error('金额必须大于0'));
                  }
                  return Promise.resolve();
                }}
            ]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              placeholder="请输入金额" 
              min={0.01}
              step={0.01}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
            rules={[{ required: true, message: '请输入描述' }]}
          >
            <Input placeholder="请输入交易描述" />
          </Form.Item>

          <Form.Item
            name="date"
            label="日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker 
              style={{ width: '100%' }} 
              placeholder="选择交易日期"
            />
          </Form.Item>

          <Form.Item style={{ textAlign: 'right' }}>
            <Button onClick={handleCancel} style={{ marginRight: 10 }}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              确定
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Transactions;
