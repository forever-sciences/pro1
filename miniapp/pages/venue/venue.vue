<template>
  <view class="container" v-if="venue">
    <view class="hero" :style="{ background: bgColor }">
      <text class="hero-icon">{{ getIcon(venue.type) }}</text>
    </view>

    <view class="info-card">
      <view class="title">{{ venue.name }}</view>
      <view class="desc">{{ venue.description || '暂无描述' }}</view>
      <view class="row"><text class="label">📍 地址</text><text class="value">{{ venue.address }}</text></view>
      <view class="row"><text class="label">🕐 营业时间</text><text class="value">{{ venue.open_time }} - {{ venue.close_time }}</text></view>
      <view class="row"><text class="label">👥 容纳人数</text><text class="value">{{ venue.capacity }}人</text></view>
      <view class="row"><text class="label">💰 价格</text><text class="value price">¥{{ venue.price_per_hour }}/小时</text></view>
    </view>

    <view class="booking-card">
      <view class="section-title">选择日期</view>
      <view class="date-row">
        <view
          v-for="d in dateList"
          :key="d.date"
          class="date-item"
          :class="{ active: selectedDate === d.date }"
          @click="selectDate(d.date)"
        >
          <view class="date-week">{{ d.week }}</view>
          <view class="date-day">{{ d.day }}</view>
        </view>
      </view>

      <view class="section-title" style="margin-top: 30rpx;">选择时段</view>
      <view class="time-grid">
        <view
          v-for="t in timeSlots"
          :key="t.value"
          class="time-slot"
          :class="{ disabled: isBooked(t.value), active: selectedSlot === t.value && !isBooked(t.value) }"
          @click="selectSlot(t.value)"
        >
          {{ t.label }}
        </view>
      </view>

      <view v-if="selectedSlot" class="price-info">
        预计费用：<text class="price">¥{{ calculatedPrice }}</text>
      </view>
    </view>

    <view class="footer">
      <button class="book-btn" :disabled="!canBook" @click="submitBooking">
        {{ canBook ? '立即预约' : '请选择日期和时段' }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { api } from '../../api';

const venue = ref<any>(null);
const venueId = ref('');
const selectedDate = ref('');
const selectedSlot = ref('');
const bookedSlots = ref<string[]>([]);

const bgColors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140'];
const bgColor = computed(() => bgColors[(venue.value?.id?.charCodeAt(0) || 0) % bgColors.length]);
const getIcon = (type: string) => ({ sports: '🏸', fitness: '🏋️', pool: '🏊', other: '📍' } as any)[type] || '📍';

const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const dateList = computed(() => {
  const list = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    list.push({
      date: d.toISOString().slice(0, 10),
      day: d.getDate(),
      week: i === 0 ? '今天' : i === 1 ? '明天' : weekNames[d.getDay()]
    });
  }
  return list;
});

const timeSlots = computed(() => {
  const venueObj = venue.value;
  if (!venueObj) return [];
  const slots: { value: string; label: string }[] = [];
  const [oh, om] = (venueObj.open_time || '08:00').split(':').map(Number);
  const [ch, cm] = (venueObj.close_time || '22:00').split(':').map(Number);
  for (let h = oh; h < ch; h++) {
    slots.push({ value: `${String(h).padStart(2, '0')}:00`, label: `${String(h).padStart(2, '0')}:00-${String(h + 1).padStart(2, '0')}:00` });
  }
  return slots;
});

const isBooked = (slot: string) => bookedSlots.value.includes(slot);

const calculatedPrice = computed(() => {
  if (!venue.value || !selectedSlot.value) return 0;
  return venue.value.price_per_hour || 0;
});

const canBook = computed(() => selectedDate.value && selectedSlot.value && !isBooked(selectedSlot.value));

const selectDate = async (date: string) => {
  selectedDate.value = date;
  selectedSlot.value = '';
  if (venueId.value) {
    try {
      const bookings: any[] = await api.getVenueBookings(venueId.value, date);
      bookedSlots.value = bookings.map(b => b.start_time);
    } catch (e) { bookedSlots.value = []; }
  }
};

const selectSlot = (slot: string) => {
  if (isBooked(slot)) return;
  selectedSlot.value = slot;
};

const submitBooking = async () => {
  const token = uni.getStorageSync('token');
  if (!token) {
    uni.showModal({ title: '提示', content: '请先登录', success: (res) => { if (res.confirm) uni.navigateTo({ url: '/pages/login/login' }); } });
    return;
  }
  try {
    uni.showLoading({ title: '提交中' });
    await api.createBooking({
      venue_id: venueId.value,
      date: selectedDate.value,
      start_time: selectedSlot.value,
      end_time: String(Number(selectedSlot.value.slice(0, 2)) + 1).padStart(2, '0') + ':00'
    });
    uni.hideLoading();
    uni.showToast({ title: '预约成功', icon: 'success' });
    setTimeout(() => uni.switchTab({ url: '/pages/booking/booking' }), 1000);
  } catch (e: any) {
    uni.hideLoading();
  }
};

onMounted(() => {
  const pages = getCurrentPages();
  const page: any = pages[pages.length - 1];
  venueId.value = page.options.id;
  api.getVenue(venueId.value).then((d: any) => {
    venue.value = d;
    selectedDate.value = dateList.value[0].date;
    selectDate(selectedDate.value);
  });
});
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; padding-bottom: 140rpx; }
.hero {
  height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero-icon { font-size: 160rpx; }
.info-card {
  background: #fff;
  margin: -40rpx 20rpx 20rpx;
  padding: 30rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.08);
}
.title { font-size: 36rpx; font-weight: bold; margin-bottom: 12rpx; }
.desc { font-size: 26rpx; color: #666; margin-bottom: 20rpx; }
.row { display: flex; justify-content: space-between; padding: 16rpx 0; border-bottom: 1rpx solid #f5f5f5; font-size: 28rpx; }
.row:last-child { border-bottom: none; }
.label { color: #888; }
.value { color: #333; }
.value.price { color: #ff4d4f; font-weight: bold; font-size: 32rpx; }

.booking-card {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 16rpx;
}
.section-title { font-size: 30rpx; font-weight: bold; margin-bottom: 20rpx; }
.date-row { display: flex; gap: 16rpx; overflow-x: auto; }
.date-item {
  flex-shrink: 0;
  width: 100rpx;
  height: 120rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.date-item.active { background: #1677ff; color: #fff; }
.date-week { font-size: 22rpx; }
.date-day { font-size: 36rpx; font-weight: bold; margin-top: 4rpx; }

.time-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.time-slot {
  width: calc((100% - 48rpx) / 4);
  padding: 20rpx 0;
  background: #f5f5f5;
  border-radius: 12rpx;
  text-align: center;
  font-size: 26rpx;
}
.time-slot.active { background: #1677ff; color: #fff; }
.time-slot.disabled { background: #ffeaea; color: #ccc; }

.price-info {
  margin-top: 30rpx;
  text-align: right;
  font-size: 28rpx;
}
.price-info .price { color: #ff4d4f; font-size: 36rpx; font-weight: bold; margin-left: 8rpx; }

.footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0,0,0,0.08);
}
.book-btn {
  background: #1677ff !important;
  color: #fff;
  border-radius: 40rpx;
  font-size: 32rpx;
}
.book-btn[disabled] { background: #ccc !important; color: #fff; }
</style>
