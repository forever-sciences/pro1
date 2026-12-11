import { useEffect, useState } from 'react';
import { Table, Tag } from 'antd';
import { statsApi } from '../api';

export default function Users() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    statsApi.users().then((res: any) => {
      setData(res.data);
    }).finally(() => setLoading(false));
  }, []);

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '手机', dataIndex: 'phone', key: 'phone', render: (v: string) => v || '-' },
    {
      title: '角色', dataIndex: 'role', key: 'role', render: (r: string) => (
        <Tag color={r === 'admin' ? 'red' : 'blue'}>{r === 'admin' ? '管理员' : '普通用户'}</Tag>
      )
    },
    { title: '注册时间', dataIndex: 'created_at', key: 'created_at' }
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>用户管理</h2>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />
    </div>
  );
}
