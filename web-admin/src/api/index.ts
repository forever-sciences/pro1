import request from './request';

export const authApi = {
  login: (username: string, password: string) =>
    request.post('/auth/login', { username, password }),
  register: (data: any) => request.post('/auth/register', data),
  getMe: () => request.get('/auth/me')
};

export const venueApi = {
  list: (params?: any) => request.get('/venues', { params }),
  detail: (id: string) => request.get(`/venues/${id}`),
  create: (data: any) => request.post('/venues', data),
  update: (id: string, data: any) => request.put(`/venues/${id}`, data),
  remove: (id: string) => request.delete(`/venues/${id}`)
};

export const bookingApi = {
  list: (params?: any) => request.get('/bookings', { params }),
  updateStatus: (id: string, status: string) =>
    request.put(`/bookings/${id}/status`, { status })
};

export const statsApi = {
  dashboard: () => request.get('/stats/dashboard'),
  weekTrend: () => request.get('/stats/trend/week'),
  venueRanking: () => request.get('/stats/venue/ranking'),
  users: () => request.get('/stats/users')
};
