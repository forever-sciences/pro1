// 后端API基础地址 - 开发时指向本地后端
// 注意：小程序真机调试时需要使用可访问的 HTTPS 域名
export const BASE_URL = 'http://localhost:3000/api';

export function request<T = any>(url: string, options: any = {}): Promise<T> {
  const token = uni.getStorageSync('token');
  const header: any = {
    'Content-Type': 'application/json',
    ...(options.header || {})
  };
  if (token) header.Authorization = `Bearer ${token}`;

  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + url,
      method: options.method || 'GET',
      data: options.data,
      header,
      success: (res: any) => {
        if (res.statusCode === 401) {
          uni.removeStorageSync('token');
          uni.redirectTo({ url: '/pages/login/login' });
          reject(new Error('未登录'));
          return;
        }
        if (res.data && res.data.code === 0) {
          resolve(res.data.data);
        } else {
          uni.showToast({ title: res.data?.message || '请求失败', icon: 'none' });
          reject(new Error(res.data?.message || '请求失败'));
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      }
    });
  });
}

export const api = {
  // 认证
  login: (username: string, password: string) =>
    request('/auth/login', { method: 'POST', data: { username, password } }),
  register: (username: string, password: string, nickname?: string) =>
    request('/auth/register', { method: 'POST', data: { username, password, nickname } }),
  getMe: () => request('/auth/me'),

  // 场馆
  getVenues: (params?: any) => {
    const qs = params ? '?' + Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&') : '';
    return request('/venues' + qs);
  },
  getVenue: (id: string) => request(`/venues/${id}`),

  // 预约
  createBooking: (data: any) => request('/bookings', { method: 'POST', data }),
  getMyBookings: () => request('/bookings/mine'),
  cancelBooking: (id: string) => request(`/bookings/${id}/cancel`, { method: 'PUT' }),
  getVenueBookings: (venueId: string, date: string) =>
    request(`/bookings/venue/${venueId}/date/${date}`)
};
