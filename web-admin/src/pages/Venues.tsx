import { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { venueApi } from '../api';

const venueTypes = [
  { value: 'sports', label: '球类运动' },
  { value: 'fitness', label: '健身' },
  { value: 'pool', label: '游泳' },
  { value: 'other', label: '其他' }
];

export default function Venues() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res: any = await venueApi.list();
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openModal = (row?: any) => {
    if (row) {
      setEditId(row.id);
      form.setFieldsValue(row);
    } else {
      setEditId(null);
      form.resetFields();
      form.setFieldsValue({ open_time: '08:00', close_time: '22:00', capacity: 50, price_per_hour: 0 });
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editId) {
        await venueApi.update(editId, values);
        message.success('更新成功');
      } else {
        await venueApi.create(values);
        message.success('创建成功');
      }
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      if (err.errorFields) return;
      message.error(err.message || '操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    await venueApi.remove(id);
    message.success('删除成功');
    fetchData();
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '类型', dataIndex: 'type', key: 'type', render: (t: string) => venueTypes.find(v => v.value === t)?.label || t },
    { title: '地址', dataIndex: 'address', key: 'address' },
    { title: '容纳人数', dataIndex: 'capacity', key: 'capacity' },
    { title: '价格/小时', dataIndex: 'price_per_hour', key: 'price_per_hour', render: (v: number) => `¥${v}` },
    { title: '营业时间', key: 'time', render: (_: any, r: any) => `${r.open_time} - ${r.close_time}` },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => (
      <span style={{ color: s === 'active' ? '#52c41a' : '#ff4d4f' }}>{s === 'active' ? '营业中' : '已关闭'}</span>
    )},
    {
      title: '操作', key: 'action', render: (_: any, r: any) => (
        <Space>
          <Button icon={<EditOutlined />} size="small" onClick={() => openModal(r)}>编辑</Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(r.id)}>
            <Button icon={<DeleteOutlined />} size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>场馆管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>新增场馆</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />

      <Modal
        title={editId ? '编辑场馆' : '新增场馆'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="场馆名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}>
            <Select options={venueTypes} />
          </Form.Item>
          <Form.Item name="address" label="地址">
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="capacity" label="容纳人数">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="price_per_hour" label="价格(元/小时)">
            <InputNumber min={0} step={10} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="open_time" label="开始时间">
            <Input placeholder="08:00" />
          </Form.Item>
          <Form.Item name="close_time" label="结束时间">
            <Input placeholder="22:00" />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select options={[{ value: 'active', label: '营业中' }, { value: 'inactive', label: '已关闭' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
