<template>
  <view class="container">
    <view class="search-bar">
      <input class="search-input" v-model="keyword" placeholder="搜索场馆名称..." confirm-type="search" @confirm="loadData" />
      <view class="search-btn" @click="loadData">搜索</view>
    </view>

    <view class="filter-tabs">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: activeType === tab.value }"
        @click="selectType(tab.value)"
      >
        {{ tab.label }}
      </view>
    </view>

    <view class="venue-list">
      <view v-for="venue in venues" :key="venue.id" class="venue-card" @click="goDetail(venue.id)">
        <view class="venue-image" :style="{ background: getGradient(venue.id) }">
          <text class="venue-icon">{{ getIcon(venue.type) }}</text>
        </view>
        <view class="venue-info">
          <view class="venue-name">{{ venue.name }}</view>
          <view class="venue-addr">📍 {{ venue.address }}</view>
          <view class="venue-meta">
            <text class="venue-type">{{ getTypeLabel(venue.type) }}</text>
            <text class="venue-price">¥{{ venue.price_per_hour }}/小时</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="loading && venues.length === 0" class="loading">加载中...</view>
    <view v-else-if="!loading && venues.length === 0" class="empty">
      <text style="font-size: 80rpx;">🎾</text>
      <view style="color: #999; margin-top: 20rpx;">暂无场馆</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api } from '../../api';

const keyword = ref('');
const activeType = ref('');
const venues = ref<any[]>([]);
const loading = ref(false);

const tabs = [
  { value: '', label: '全部' },
  { value: 'sports', label: '球类' },
  { value: 'fitness', label: '健身' },
  { value: 'pool', label: '游泳' }
];

const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140'];
const getGradient = (id: string) => colors[(id?.charCodeAt(0) || 0) % colors.length];
const getIcon = (type: string) => ({ sports: '🏸', fitness: '🏋️', pool: '🏊', other: '📍' } as any)[type] || '📍';
const getTypeLabel = (type: string) => ({ sports: '球类运动', fitness: '健身', pool: '游泳', other: '其他' } as any)[type] || '其他';

const selectType = (t: string) => {
  activeType.value = t;
  loadData();
};

const loadData = async () => {
  loading.value = true;
  try {
    const data: any[] = await api.getVenues({ type: activeType.value, status: 'active' });
    venues.value = keyword.value
      ? data.filter(v => v.name.includes(keyword.value))
      : data;
  } catch (e) {}
  loading.value = false;
};

const goDetail = (id: string) => {
  uni.navigateTo({ url: `/pages/venue/venue?id=${id}` });
};

onMounted(loadData);
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; }
.search-bar {
  display: flex;
  padding: 20rpx;
  background: #1677ff;
}
.search-input {
  flex: 1;
  height: 72rpx;
  background: #fff;
  border-radius: 36rpx;
  padding: 0 30rpx;
  font-size: 28rpx;
}
.search-btn {
  margin-left: 16rpx;
  padding: 0 30rpx;
  background: rgba(255,255,255,0.3);
  color: #fff;
  border-radius: 36rpx;
  font-size: 28rpx;
  line-height: 72rpx;
}
.filter-tabs {
  display: flex;
  padding: 20rpx;
  background: #fff;
  gap: 16rpx;
  border-bottom: 1rpx solid #eee;
}
.tab-item {
  padding: 12rpx 28rpx;
  background: #f5f5f5;
  border-radius: 30rpx;
  font-size: 26rpx;
  color: #666;
}
.tab-item.active {
  background: #1677ff;
  color: #fff;
}
.venue-list { padding: 20rpx; }
.venue-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.05);
}
.venue-image {
  width: 180rpx;
  height: 180rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 24rpx;
}
.venue-icon { font-size: 80rpx; }
.venue-info { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.venue-name { font-size: 32rpx; font-weight: bold; margin-bottom: 12rpx; }
.venue-addr { font-size: 24rpx; color: #888; margin-bottom: 12rpx; }
.venue-meta { display: flex; align-items: center; gap: 16rpx; }
.venue-type {
  font-size: 22rpx;
  color: #1677ff;
  background: #e6f4ff;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
}
.venue-price { font-size: 26rpx; color: #ff4d4f; font-weight: bold; }
.loading, .empty { text-align: center; padding: 100rpx 0; color: #999; }
</style>
