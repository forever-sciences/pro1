<template>
  <view class="container">
    <view class="tabs">
      <view
        v-for="t in tabList"
        :key="t.value"
        class="tab"
        :class="{ active: activeTab === t.value }"
        @click="switchTab(t.value)"
      >{{ t.label }}</view>
    </view>

    <view class="booking-list">
      <view v-for="b in filteredList" :key="b.id" class="booking-card">
        <view class="booking-header">
          <view class="venue-name">{{ b.venue_name }}</view>
          <text :class="['status-tag', `status-${b.status}`]">{{ getStatusLabel(b.status) }}</text>
        </view>
        <view class="booking-detail">
          <view class="detail-row">
            <text class="label">📍 场馆地址</text>
            <text class="value">{{ b.venue_address }}</text>
          </view>
          <view class="detail-row">
            <text class="label">📅 预约日期</text>
            <text class="value">{{ b.date }}</text>
          </view>
          <view class="detail-row">
            <text class="label">🕐 预约时段</text>
            <text class="value">{{ b.start_time }} - {{ b.end_time }}</text>
          </view>
          <view class="detail-row">
            <text class="label">💰 订单金额</text>
            <text class="value price">¥{{ Number(b.total_price).toFixed(2) }}</text>
          </view>
        </view>
        <view class="booking-footer">
          <text class="order-time">下单时间: {{ formatTime(b.created_at) }}</text>
          <button
            v-if="b.status === 'pending' || b.status === 'confirmed'"
            class="cancel-btn"
            size="mini"
            @click="cancelBooking(b.id)"
          >取消预约</button>
        </view>
      </view>

      <view v-if="loading && list.length === 0" class="empty">加载中...</view>
      <view v-else-if="!loading && filteredList.length === 0" class="empty">
        <text style="font-size: 80rpx;">📋</text>
        <view style="color: #999; margin-top: 20rpx;">暂无订单</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { api } from '../../api';

const list = ref<any[]>([]);
const loading = ref(false);
const activeTab = ref('all');

const tabList = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
];

const getStatusLabel = (s: string) => ({ pending: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消' } as any)[s] || s;
const formatTime = (t: string) => t ? t.replace('T', ' ').slice(0, 16) : '';

const filteredList = computed(() => {
  if (activeTab.value === 'all') return list.value;
  return list.value.filter(b => b.status === activeTab.value);
});

const switchTab = (t: string) => {
  activeTab.value = t;
};

const loadData = async () => {
  const token = uni.getStorageSync('token');
  if (!token) {
    uni.showModal({ title: '提示', content: '请先登录', showCancel: false, success: () => {
      uni.switchTab({ url: '/pages/mine/mine' });
    }});
    return;
  }
  loading.value = true;
  try {
    list.value = await api.getMyBookings();
  } catch (e) {
    list.value = [];
  }
  loading.value = false;
};

const cancelBooking = (id: string) => {
  uni.showModal({
    title: '提示',
    content: '确定要取消这个预约吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await api.cancelBooking(id);
          uni.showToast({ title: '取消成功', icon: 'success' });
          loadData();
        } catch (e) {}
      }
    }
  });
};

onMounted(loadData);
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; }
.tabs {
  display: flex;
  background: #fff;
  padding: 20rpx;
  gap: 10rpx;
  overflow-x: auto;
}
.tab {
  padding: 12rpx 24rpx;
  background: #f5f5f5;
  border-radius: 30rpx;
  font-size: 26rpx;
  color: #666;
  flex-shrink: 0;
}
.tab.active { background: #1677ff; color: #fff; }

.booking-list { padding: 20rpx; }
.booking-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.05);
}
.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f5f5f5;
  margin-bottom: 20rpx;
}
.venue-name { font-size: 32rpx; font-weight: bold; }
.status-tag { font-size: 24rpx; padding: 6rpx 16rpx; border-radius: 20rpx; }
.status-pending { background: #fff7e6; color: #fa8c16; }
.status-confirmed { background: #e6f4ff; color: #1677ff; }
.status-completed { background: #f6ffed; color: #52c41a; }
.status-cancelled { background: #fff1f0; color: #ff4d4f; }

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 10rpx 0;
  font-size: 26rpx;
}
.detail-row .label { color: #888; }
.detail-row .value { color: #333; max-width: 60%; text-align: right; }
.detail-row .value.price { color: #ff4d4f; font-weight: bold; }

.booking-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f5f5f5;
}
.order-time { font-size: 22rpx; color: #999; }
.cancel-btn {
  background: #fff;
  border: 1rpx solid #ff4d4f;
  color: #ff4d4f;
  font-size: 24rpx;
  padding: 8rpx 24rpx;
  border-radius: 30rpx;
}
.empty { text-align: center; padding: 100rpx 0; color: #999; }
</style>
