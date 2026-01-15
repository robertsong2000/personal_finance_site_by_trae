import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message } from 'antd';
import { MailOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const ForgotPassword: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleResetPassword = async (values: { email: string }) => {
    setLoading(true);
    try {
      const success = await resetPassword(values.email);
      if (success) {
        message.success('密码重置链接已发送到您的邮箱');
        navigate('/login');
      } else {
        message.error('该邮箱未注册');
      }
    } catch (error) {
      message.error('重置密码失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
      <Card title="忘记密码" style={{ width: 400 }}>
        <Form
          name="forgotPassword"
          onFinish={handleResetPassword}
        >
          <Form.Item
            name="email"
            rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效的邮箱地址' }]}
          >
            <Input prefix={<MailOutlined />} placeholder="邮箱" />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Link to="/login">返回登录</Link>
              <Button type="primary" htmlType="submit" loading={loading}>
                发送重置链接
              </Button>
            </div>
          </Form.Item>

          <Form.Item>
            <div style={{ textAlign: 'center' }}>
              还没有账号？ <Link to="/register">立即注册</Link>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ForgotPassword;
