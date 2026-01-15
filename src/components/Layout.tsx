import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Layout as AntLayout, Menu, Button } from 'antd';
import {
  DashboardOutlined,
  TransactionOutlined,
  PieChartOutlined,
  FileTextOutlined,
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons';

const { Sider, Content, Header } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const { logout } = useAuth();
  
  // 菜单项配置
  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: '仪表盘', path: '/' },
    { key: '/transactions', icon: <TransactionOutlined />, label: '收支记录', path: '/transactions' },
    { key: '/budgets', icon: <PieChartOutlined />, label: '预算管理', path: '/budgets' },
    { key: '/reports', icon: <FileTextOutlined />, label: '财务报表', path: '/reports' },
    { key: '/settings', icon: <SettingOutlined />, label: '设置', path: '/settings' },
  ];
  
  // 转换为Menu的items格式
  const menuItemsConfig = [
    ...menuItems.map(item => ({
      key: item.key,
      icon: item.icon,
      label: <Link to={item.path}>{item.label}</Link>
    })),
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: logout
    }
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={250}>
        <div style={{ padding: '16px', color: 'white', fontSize: '18px', fontWeight: 'bold', textAlign: 'center' }}>
          个人财务管理
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          style={{ height: '100%', borderRight: 0 }}
          items={menuItemsConfig}
        />
      </Sider>
      <AntLayout>
        <Header style={{ background: 'white', padding: '0 20px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
          <Button type="text" icon={<LogoutOutlined />} onClick={logout}>
            退出登录
          </Button>
        </Header>
        <Content style={{ margin: '20px', background: '#f0f2f5', minHeight: 280 }}>
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
