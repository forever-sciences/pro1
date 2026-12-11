import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Spin } from 'antd';
import { UserOutlined, ShopOutlined, CalendarOutlined, DollarOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { statsApi } from '../api';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<any>({});
  const [trend, setTrend] = useState<any[]>([]);
  const [ranking, setRanking] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      statsApi.dashboard(),
      statsApi.weekTrend(),
      statsApi.venueRanking()
    ]).then(([d, t, r]: any) => {
      setDashboard(d.data);
      setTrend(t.data);
      setRanking(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;

  const trendOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['预约数', '营业额'] },
    xAxis: { type: 'category', data: trend.map((t: any) => t.date.slice(5)) },
    yAxis: [
      { type: 'value', name: '预约数' },
      { type: 'value', name: '营业额(元)' }
    ],
    series: [
      { name: '预约数', type: 'bar', data: trend.map((t: any) => t.count), itemStyle: { color: '#1677ff' } },
      { name: '营业额', type: 'line', yAxisIndex: 1, data: trend.map((t: any) => t.revenue), itemStyle: { color: '#52c41a' } }
    ]
  };

  const rankingOption = {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'value' },
    yAxis: { type: 'category', data: ranking.map((r: any) => r.name).reverse() },
    series: [{
      type: 'bar',
      data: ranking.map((r: any) => r.count).reverse(),
      itemStyle: { color: '#722ed1' }
    }]
  };

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>数据概览</h2>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card><Statistic title="用户总数" prefix={<UserOutlined />} value={dashboard.totalUsers || 0} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="场馆数量" prefix={<ShopOutlined />} value={dashboard.totalVenues || 0} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="今日预约" prefix={<CalendarOutlined />} value={dashboard.todayBookings || 0} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="累计营业额(元)" prefix={<DollarOutlined />} value={dashboard.totalRevenue || 0} precision={2} /></Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={14}>
          <Card title="近7天预约趋势" style={{ marginBottom: 16 }}>
            <ReactECharts option={trendOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col span={10}>
          <Card title="场馆预约排行" style={{ marginBottom: 16 }}>
            <ReactECharts option={rankingOption} style={{ height: 350 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
