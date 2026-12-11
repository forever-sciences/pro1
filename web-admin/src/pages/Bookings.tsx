import { useEffect, useState } from 'react';
import { Table, Select, DatePicker, Input, Button, Space, Tag, message } from 'antd';
import { bookingApi, venueApi } from '../api';

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'orange', text: '待确认' },
  confirmed: { color: 'blue', text: '已确认' },
  cancelled: { color: 'red', text: '已取消' },
  completed: { color: 'green', text: '已完成' }
};

export default function Bookings() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<any>({});
  const [venues, setVenues] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res: any = await bookingApi.list(filter);
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    venueApi.list().then((res: any) => setVenues(res.data));
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    await bookingApi.updateStatus(id, status);
    message.success('状态更新成功');
    fetchData();
  };

  const columns = [
    { title: '用户', dataIndex: 'nickname', key: 'nickname', render: (v: string, r: any) => v || r.username },
    { title: '场馆', dataIndex: 'venue_name', key: 'venue_name' },
    { title: '预约日期', dataIndex: 'date', key: 'date' },
    { title: '时段', key: 'time', render: (_: any, r: any) => `${r.start_time} - ${r.end_time}` },
    { title: '金额', dataIndex: 'total_price', key: 'total_price', render: (v: number) => `¥${v.toFixed(2)}` },
    {
      title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => {
        const info = statusMap[s] || { color: 'default', text: s };
        return <Tag color={info.color}>{info.text}</Tag>;
      }
    },
    {
      title: '操作', key: 'action', render: (_: any, r: any) => (
        <Space size="small">
          {r.status === 'pending' && (
            <Button size="small" type="primary" onClick={() => handleStatusChange(r.id, 'confirmed')}>确认</Button>
          )}
          {r.status === 'confirmed' && (
            <Button size="small" style={{ color: '#52c41a', borderColor: '#52c41a' }} onClick={() => handleStatusChange(r.id, 'completed')}>完成</Button>
          )}
          {(r.status === 'pending' || r.status === 'confirmed') && (
            <Button size="small" danger onClick={() => handleStatusChange(r.id, 'cancelled')}>取消</Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>预约订单</h2>

      <Space style={{ marginBottom: 16 }} wrap>
        <Select
          placeholder="状态筛选"
          style={{ width: 120 }}
          allowClear
          options={Object.entries(statusMap).map(([k, v]) => ({ value: k, label: v.text }))}
          onChange={(v) => setFilter({ ...filter, status: v })}
        />
        <Select
          placeholder="选择场馆"
          style={{ width: 160 }}
          allowClear
          options={venues.map((v: any) => ({ value: v.id, label: v.name }))}
          onChange={(v) => setFilter({ ...filter, venue_id: v })}
        />
        <DatePicker
          placeholder="预约日期"
          onChange={(_, ds) => setFilter({ ...filter, date: ds })}
        />
        <Input
          placeholder="搜索用户/场馆"
          style={{ width: 200 }}
          allowClear
          onChange={(e) => setFilter({ ...filter, keyword: e.target.value })}
        />
        <Button type="primary" onClick={fetchData}>查询</Button>
        <Button onClick={() => { setFilter({}); setData([]); fetchData(); }}>重置</Button>
      </Space>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />
    </div>
  );
}
