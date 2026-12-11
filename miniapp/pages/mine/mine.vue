<template>
  <view class="container">
    <view v-if="user" class="profile-card">
      <view class="avatar">{{ user.nickname?.charAt(0) || user.username?.charAt(0) || 'U' }}</view>
      <view class="user-info">
        <view class="nickname">{{ user.nickname || user.username }}</view>
        <view class="username">@{{ user.username }}</view>
      </view>
    </view>

    <view v-else class="profile-card" @click="goLogin">
      <view class="avatar">👤</view>
      <view class="user-info">
        <view class="nickname">未登录</view>
        <view class="username">点击登录 / 注册</view>
      </view>
      <view class="arrow">›</view>
    </view>

    <view class="menu-card">
      <view class="menu-item" @click="goOrders">
        <text class="icon">📋</text>
        <text class="menu-text">我的订单</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item" @click="goHome">
        <text class="icon">🎾</text>
        <text class="menu-text">浏览场馆</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="icon">📞</text>
        <text class="menu-text">联系客服</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <button v-if="user" class="logout-btn" @click="logout">退出登录</button>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const user = ref<any>(null);

const loadUser = () => {
  const u = uni.getStorageSync('user');
  if (u) user.value = JSON.parse(u);
};

const goLogin = () => uni.navigateTo({ url: '/pages/login/login' });
const goOrders = () => uni.switchTab({ url: '/pages/booking/booking' });
const goHome = () => uni.switchTab({ url: '/pages/index/index' });

const logout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('token');
        uni.removeStorageSync('user');
        user.value = null;
        uni.showToast({ title: '已退出登录' });
      }
    }
  });
};

onMounted(loadUser);
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; }
.profile-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #1677ff, #4361ee);
  padding: 60rpx 40rpx;
  margin: 0;
}
.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: rgba(255,255,255,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 56rpx;
  color: #fff;
  font-weight: bold;
  margin-right: 28rpx;
}
.user-info { flex: 1; }
.nickname { font-size: 36rpx; color: #fff; font-weight: bold; }
.username { font-size: 26rpx; color: rgba(255,255,255,0.8); margin-top: 8rpx; }
.arrow { font-size: 48rpx; color: rgba(255,255,255,0.6); }

.menu-card {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}
.menu-item:last-child { border-bottom: none; }
.icon { font-size: 40rpx; margin-right: 20rpx; }
.menu-text { flex: 1; font-size: 30rpx; }
.menu-item .arrow { font-size: 36rpx; color: #ccc; }

.logout-btn {
  margin: 40rpx;
  background: #fff;
  color: #ff4d4f;
  border-radius: 40rpx;
}
</style>
