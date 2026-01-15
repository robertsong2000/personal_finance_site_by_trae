import React, { useState } from 'react';
import { 
  Card, Button, Upload, message, Popconfirm, Tabs, 
  Typography, Space, Divider
} from 'antd';

const { Title, Text } = Typography;
import {
  DownloadOutlined, UploadOutlined, DeleteOutlined,
  DatabaseOutlined, FileTextOutlined
} from '@ant-design/icons';
import { useFinance } from '../contexts/FinanceContext';
import { formatDate } from '../utils';
import Papa from 'papaparse';

const Settings: React.FC = () => {
  const { transactions, budgets, categories } = useFinance();
  const [loading, setLoading] = useState(false);

  // 导出所有数据为JSON（备份）
  const exportAllData = () => {
    const allData = {
      transactions,
      budgets,
      categories,
      exportDate: new Date().toISOString()
    };

    const jsonData = JSON.stringify(allData, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `财务数据备份_${formatDate(new Date(), 'YYYY-MM-DD')}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('数据备份成功');
  };

  // 恢复数据
  const handleRestoreData = (file: File) => {
    setLoading(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        // 验证备份数据格式
        if (!data.transactions || !Array.isArray(data.transactions)) {
          throw new Error('备份文件格式不正确');
        }

        // 恢复数据到本地存储
        localStorage.setItem('transactions', JSON.stringify(data.transactions));
        localStorage.setItem('budgets', JSON.stringify(data.budgets || []));
        localStorage.setItem('categories', JSON.stringify(data.categories || []));
        
        message.success('数据恢复成功，请刷新页面');
      } catch (error) {
        message.error('数据恢复失败：' + (error instanceof Error ? error.message : '未知错误'));
      } finally {
        setLoading(false);
      }
    };
    
    reader.readAsText(file);
    return false; // 阻止自动上传
  };

  // 清除所有数据
  const handleClearAllData = () => {
    try {
      // 清除本地存储中的所有数据
      localStorage.removeItem('transactions');
      localStorage.removeItem('budgets');
      localStorage.removeItem('categories');
      message.success('所有数据已清除，请刷新页面');
    } catch (error) {
      message.error('清除数据失败：' + (error instanceof Error ? error.message : '未知错误'));
    }
  };

  // 导出交易数据为CSV
  const exportTransactionsToCSV = () => {
    const csvData = transactions.map(t => ({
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
    link.setAttribute('download', `交易记录_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('交易记录导出成功');
  };

  // 导出预算数据为CSV
  const exportBudgetsToCSV = () => {
    const csvData = budgets.map(b => ({
      分类: b.category,
      预算金额: b.amount,
      已使用: b.spent,
      开始日期: formatDate(b.startDate),
      结束日期: formatDate(b.endDate)
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `预算数据_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('预算数据导出成功');
  };

  return (
    <div>
      <h1>设置</h1>
      <Tabs 
        defaultActiveKey="1"
        items={[
          {
            key: '1',
            label: <span><DatabaseOutlined /> 数据管理</span>,
            children: (
              <>
                <Card title="数据备份与恢复">
                  <Space orientation="vertical" style={{ width: '100%' }}>
                    <div>
                      <Title level={5}>数据备份</Title>
                      <Text>创建所有财务数据的备份文件，可用于恢复数据</Text>
                      <Divider style={{ margin: '10px 0' }} />
                      <Button 
                        type="primary" 
                        icon={<DownloadOutlined />} 
                        onClick={exportAllData}
                      >
                        备份所有数据
                      </Button>
                    </div>

                    <div>
                      <Title level={5}>数据恢复</Title>
                      <Text>从之前创建的备份文件恢复数据</Text>
                      <Divider style={{ margin: '10px 0' }} />
                      <Upload
                        beforeUpload={handleRestoreData}
                        showUploadList={false}
                        accept=".json"
                      >
                        <Button 
                          icon={<UploadOutlined />} 
                          loading={loading}
                        >
                          上传备份文件
                        </Button>
                      </Upload>
                    </div>

                    <div>
                      <Title level={5}>清除数据</Title>
                      <Text strong type="danger">警告：此操作将永久删除所有财务数据，无法恢复</Text>
                      <Divider style={{ margin: '10px 0' }} />
                      <Popconfirm
                        title="确定要清除所有数据吗？此操作无法恢复！"
                        onConfirm={handleClearAllData}
                        okText="确定"
                        cancelText="取消"
                        okType="danger"
                      >
                        <Button 
                          danger 
                          icon={<DeleteOutlined />}
                        >
                          清除所有数据
                        </Button>
                      </Popconfirm>
                    </div>
                  </Space>
                </Card>

                <Card title="数据导出" style={{ marginTop: 20 }}>
                  <Space orientation="vertical" style={{ width: '100%' }}>
                    <div>
                      <Title level={5}>交易记录导出</Title>
                      <Text>导出所有交易记录为CSV格式</Text>
                      <Divider style={{ margin: '10px 0' }} />
                      <Button 
                        icon={<DownloadOutlined />} 
                        onClick={exportTransactionsToCSV}
                      >
                        导出交易记录(CSV)
                      </Button>
                    </div>

                    <div>
                      <Title level={5}>预算数据导出</Title>
                      <Text>导出所有预算数据为CSV格式</Text>
                      <Divider style={{ margin: '10px 0' }} />
                      <Button 
                        icon={<DownloadOutlined />} 
                        onClick={exportBudgetsToCSV}
                      >
                        导出预算数据(CSV)
                      </Button>
                    </div>
                  </Space>
                </Card>
              </>
            )
          },
          {
            key: '2',
            label: <span><FileTextOutlined /> 关于</span>,
            children: (
              <Card title="关于个人财务管理系统">
                <Space orientation="vertical" style={{ width: '100%' }}>
                  <div>
                    <Title level={5}>系统信息</Title>
                    <Text>版本：1.0.0</Text>
                    <br />
                    <Text>更新日期：2026-01-15</Text>
                    <br />
                    <Text>开发者：个人财务管理团队</Text>
                  </div>
                  
                  <Divider />
                  
                  <div>
                    <Title level={5}>功能特点</Title>
                    <ul>
                      <li>完整的用户认证系统</li>
                      <li>直观的收支记录管理</li>
                      <li>强大的数据可视化仪表盘</li>
                      <li>灵活的预算管理功能</li>
                      <li>多维度的财务报表</li>
                      <li>安全的数据备份与恢复</li>
                      <li>响应式设计，适配各种设备</li>
                    </ul>
                  </div>
                  
                  <Divider />
                  
                  <div>
                    <Title level={5}>技术栈</Title>
                    <ul>
                      <li>前端框架：React 18 + TypeScript</li>
                      <li>构建工具：Vite</li>
                      <li>UI组件库：Ant Design</li>
                      <li>图表库：Recharts</li>
                      <li>路由管理：React Router v6</li>
                      <li>状态管理：React Context + useReducer</li>
                      <li>数据存储：LocalStorage</li>
                    </ul>
                  </div>
                </Space>
              </Card>
            )
          }
        ]}
      />
    </div>
  );
};

export default Settings;
