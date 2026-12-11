<template>
  <view class="container">
    <view class="logo-section">
      <text class="logo">🎾</text>
      <view class="app-name">场馆预约</view>
      <view class="app-desc">便捷的场馆在线预约平台</view>
    </view>

    <view class="form-section">
      <view class="form-item">
        <text class="icon">👤</text>
        <input v-model="form.username" class="input" placeholder="用户名" />
      </view>
      <view class="form-item">
        <text class="icon">🔒</text>
        <input v-model="form.password" class="input" type="password" placeholder="密码" />
      </view>

      <button class="submit-btn" :loading="loading" @click="onSubmit">
        {{ isRegister ? '注册' : '登录' }}
      </button>

      <view class="switch-mode" @click="isRegister = !isRegister">
        {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { api } from '../../api';

const form = ref({ username: '', password: '', nickname: '' });
const loading = ref(false);
const isRegister = ref(false);

const onSubmit = async () => {
  if (!form.value.username || !form.value.password) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    const data = isRegister.value
      ? await api.register(form.value.username, form.value.password)
      : await api.login(form.value.username, form.value.password);
    uni.setStorageSync('token', data.token);
    uni.setStorageSync('user', JSON.stringify(data.user));
    uni.showToast({ title: '成功', icon: 'success' });
    setTimeout(() => uni.switchTab({ url: '/pages/index/index' }), 800);
  } catch (e) {
    // error handled in api
  }
  loading.value = false;
};
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: linear-gradient(180deg, #1677ff 0%, #4361ee 40%, #f5f5f5 40%); }
.logo-section {
  text-align: center;
  padding: 80rpx 0 100rpx;
}
.logo { font-size: 120rpx; display: block; }
.app-name { font-size: 44rpx; font-weight: bold; color: #fff; margin-top: 20rpx; }
.app-desc { font-size: 26rpx; color: rgba(255,255,255,0.8); margin-top: 10rpx; }

.form-section {
  background: #fff;
  margin: 0 30rpx;
  border-radius: 24rpx;
  padding: 50rpx 40rpx;
  box-shadow: 0 10rpx 40rpx rgba(0,0,0,0.1);
}
.form-item {
  display: flex;
  align-items: center;
  border-bottom: 1rpx solid #eee;
  padding: 30rpx 0;
}
.icon { font-size: 36rpx; margin-right: 20rpx; }
.input { flex: 1; font-size: 30rpx; }

.submit-btn {
  background: #1677ff !important;
  color: #fff;
  border-radius: 40rpx;
  margin-top: 50rpx;
  font-size: 32rpx;
}

.switch-mode {
  text-align: center;
  color: #1677ff;
  font-size: 28rpx;
  margin-top: 30rpx;
}
</style>
