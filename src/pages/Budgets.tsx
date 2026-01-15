import React, { useState } from 'react';
import { 
  Card, Table, Button, Modal, Form, Input, Select, DatePicker, 
  message, Popconfirm, Progress, Tag 
} from 'antd';
import {
  PlusOutlined, DeleteOutlined, EditOutlined
} from '@ant-design/icons';
import { useFinance } from '../contexts/FinanceContext';
import type { Budget } from '../types';
import { formatDate, formatAmount } from '../utils';
import dayjs from 'dayjs';

const { Option } = Select;

const Budgets: React.FC = () => {
  const { 
    budgets, 
    categories, 
    addBudget, 
    updateBudget, 
    deleteBudget,
    getBudgetProgress
  } = useFinance();
  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [form] = Form.useForm();

  // 显示添加预算模态框
  const showAddModal = () => {
    setEditingBudget(null);
    setIsModalVisible(true);
    form.resetFields();
  };

  // 显示编辑预算模态框
  const showEditModal = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalVisible(true);
    form.setFieldsValue({
      ...budget,
      startDate: dayjs(budget.startDate),
      endDate: dayjs(budget.endDate)
    });
  };

  // 关闭模态框
  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingBudget(null);
    form.resetFields();
  };

  // 提交表单
  const handleSubmit = (values: any) => {
    try {
      const budgetData = {
        category: values.category,
        amount: parseFloat(values.amount),
        startDate: values.startDate.toDate(),
        endDate: values.endDate.toDate()
      };

      if (editingBudget) {
        updateBudget(editingBudget.id, budgetData);
        message.success('预算更新成功');
      } else {
        addBudget(budgetData);
        message.success('预算添加成功');
      }

      setIsModalVisible(false);
      setEditingBudget(null);
      form.resetFields();
    } catch (error) {
      message.error(editingBudget ? '预算更新失败' : '预算添加失败');
    }
  };

  // 删除预算
  const handleDelete = (id: string) => {
    try {
      deleteBudget(id);
      message.success('预算删除成功');
    } catch (error) {
      message.error('预算删除失败');
    }
  };

  // 预算分类列表
  const expenseCategories = categories.filter(c => c.type === 'expense');

  // 表格列配置
  const columns = [
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category'
    },
    {
      title: '预算金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => formatAmount(amount)
    },
    {
      title: '已使用',
      key: 'spent',
      render: (_: any, record: Budget) => {
        const { spent } = getBudgetProgress(record.category);
        return formatAmount(spent);
      }
    },
    {
      title: '剩余金额',
      key: 'remaining',
      render: (_: any, record: Budget) => {
        const { spent } = getBudgetProgress(record.category);
        const remaining = record.amount - spent;
        return (
          <span style={{ color: remaining >= 0 ? '#52c41a' : '#ff4d4f' }}>
            {formatAmount(remaining)}
          </span>
        );
      }
    },
    {
      title: '预算进度',
      key: 'progress',
      render: (_: any, record: Budget) => {
        const { percentage } = getBudgetProgress(record.category);
        return (
          <div>
            <Progress 
              percent={Math.round(percentage)} 
              status={percentage > 80 ? 'exception' : 'active'} 
              strokeColor={percentage > 80 ? '#ff4d4f' : '#1890ff'}
            />
            <span style={{ marginLeft: 10, fontSize: 12 }}>{Math.round(percentage)}%</span>
          </div>
        );
      }
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: Date) => formatDate(date)
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date: Date) => formatDate(date)
    },
    {
      title: '状态',
      key: 'status',
      render: (_: any, record: Budget) => {
        const now = new Date();
        const startDate = new Date(record.startDate);
        const endDate = new Date(record.endDate);
        
        if (now < startDate) {
          return <Tag color="blue">未开始</Tag>;
        } else if (now > endDate) {
          return <Tag color="gray">已过期</Tag>;
        } else {
          const { percentage } = getBudgetProgress(record.category);
          if (percentage >= 100) {
            return <Tag color="red">已超支</Tag>;
          }
          return <Tag color="green">进行中</Tag>;
        }
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Budget) => (
        <>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            style={{ marginRight: 10 }}
            onClick={() => showEditModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个预算吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>预算管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={showAddModal}>
          添加预算
        </Button>
      </div>

      {/* 预算列表 */}
      <Card>
        {budgets.length > 0 ? (
          <Table 
            columns={columns} 
            dataSource={budgets} 
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50']
            }}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#8c8c8c' }}>
            暂无预算数据，点击右上角"添加预算"开始设置
          </div>
        )}
      </Card>

      {/* 添加/编辑预算模态框 */}
      <Modal
        title={editingBudget ? "编辑预算" : "添加预算"}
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
            name="category"
            label="分类"
            rules={[{ required: true, message: '请选择预算分类' }]}
          >
            <Select placeholder="选择预算分类">
              {expenseCategories.map(category => (
                <Option key={category.id} value={category.name}>
                  {category.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="预算金额"
            rules={[
              { required: true, message: '请输入预算金额' },
              { type: 'number', message: '请输入有效的数字' },
              { min: 0.01, message: '预算金额必须大于0' }
            ]}
          >
            <Input placeholder="请输入预算金额" addonAfter="元" />
          </Form.Item>

          <Form.Item
            name="startDate"
            label="开始日期"
            rules={[{ required: true, message: '请选择开始日期' }]}
          >
            <DatePicker 
              style={{ width: '100%' }} 
              placeholder="选择开始日期"
            />
          </Form.Item>

          <Form.Item
            name="endDate"
            label="结束日期"
            rules={[
              { required: true, message: '请选择结束日期' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || !getFieldValue('startDate')) {
                    return Promise.resolve();
                  }
                  if (value.isBefore(getFieldValue('startDate'))) {
                    return Promise.reject(new Error('结束日期不能早于开始日期'));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <DatePicker 
              style={{ width: '100%' }} 
              placeholder="选择结束日期"
            />
          </Form.Item>

          <Form.Item style={{ textAlign: 'right' }}>
            <Button onClick={handleCancel} style={{ marginRight: 10 }}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              {editingBudget ? '更新' : '确定'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Budgets;
