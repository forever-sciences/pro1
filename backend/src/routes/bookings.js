const express = require('express');
const db = require('../models/database');
const { generateId, formatResponse } = require('../utils/common');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// 检测时间冲突
const checkConflict = (venueId, date, startTime, endTime, excludeBookingId = null) => {
  let sql = `SELECT * FROM bookings 
    WHERE venue_id = ? AND date = ? AND status IN ('pending', 'confirmed')
    AND (start_time < ? AND end_time > ?)`;
  const params = [venueId, date, endTime, startTime];
  if (excludeBookingId) {
    sql += ' AND id != ?';
    params.push(excludeBookingId);
  }
  return db.prepare(sql).all(...params);
};

// 用户创建预约
router.post('/', auth, (req, res) => {
  const { venue_id, date, start_time, end_time, remark } = req.body;
  if (!venue_id || !date || !start_time || !end_time) {
    return res.json(formatResponse(400, '预约信息不完整'));
  }

  const venue = db.prepare('SELECT * FROM venues WHERE id = ? AND status = "active"').get(venue_id);
  if (!venue) return res.json(formatResponse(400, '场馆不可用'));

  const conflicts = checkConflict(venue_id, date, start_time, end_time);
  if (conflicts.length > 0) {
    return res.json(formatResponse(409, '该时段已被预约'));
  }

  // 计算价格
  const [sh, sm] = start_time.split(':').map(Number);
  const [eh, em] = end_time.split(':').map(Number);
  const hours = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
  const total_price = Math.max(1, hours) * (venue.price_per_hour || 0);

  const id = generateId();
  db.prepare(
    `INSERT INTO bookings (id, user_id, venue_id, date, start_time, end_time, total_price, remark)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, req.user.id, venue_id, date, start_time, end_time, total_price, remark || '');

  res.json(formatResponse(0, '预约成功', { id, total_price }));
});

// 获取我的预约
router.get('/mine', auth, (req, res) => {
  const bookings = db.prepare(
    `SELECT b.*, v.name as venue_name, v.address as venue_address 
     FROM bookings b LEFT JOIN venues v ON b.venue_id = v.id 
     WHERE b.user_id = ? ORDER BY b.date DESC, b.start_time DESC`
  ).all(req.user.id);
  res.json(formatResponse(0, 'ok', bookings));
});

// 获取场馆某日已预约时段（供小程序查询可选时段）
router.get('/venue/:venueId/date/:date', (req, res) => {
  const bookings = db.prepare(
    `SELECT start_time, end_time FROM bookings 
     WHERE venue_id = ? AND date = ? AND status IN ('pending', 'confirmed')`
  ).all(req.params.venueId, req.params.date);
  res.json(formatResponse(0, 'ok', bookings));
});

// 管理后台：获取全部预约（支持筛选）
router.get('/', auth, requireRole(['admin']), (req, res) => {
  const { status, date, venue_id, keyword } = req.query;
  let sql = `SELECT b.*, v.name as venue_name, u.username, u.nickname
    FROM bookings b 
    LEFT JOIN venues v ON b.venue_id = v.id
    LEFT JOIN users u ON b.user_id = u.id
    WHERE 1=1`;
  const params = [];
  if (status) { sql += ' AND b.status = ?'; params.push(status); }
  if (date) { sql += ' AND b.date = ?'; params.push(date); }
  if (venue_id) { sql += ' AND b.venue_id = ?'; params.push(venue_id); }
  if (keyword) {
    sql += ' AND (u.username LIKE ? OR u.nickname LIKE ? OR v.name LIKE ?)';
    const kw = `%${keyword}%`;
    params.push(kw, kw, kw);
  }
  sql += ' ORDER BY b.created_at DESC LIMIT 200';

  const bookings = db.prepare(sql).all(...params);
  res.json(formatResponse(0, 'ok', bookings));
});

// 管理员更新预约状态
router.put('/:id/status', auth, requireRole(['admin']), (req, res) => {
  const { status } = req.body;
  const valid = ['confirmed', 'cancelled', 'completed', 'pending'];
  if (!valid.includes(status)) return res.json(formatResponse(400, '无效状态'));

  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json(formatResponse(0, '状态更新成功'));
});

// 用户取消自己的预约
router.put('/:id/cancel', auth, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.json(formatResponse(404, '预约不存在'));
  if (booking.user_id !== req.user.id) return res.json(formatResponse(403, '无权操作'));
  if (booking.status === 'completed') return res.json(formatResponse(400, '已完成的预约不能取消'));

  db.prepare('UPDATE bookings SET status = "cancelled" WHERE id = ?').run(req.params.id);
  res.json(formatResponse(0, '取消成功'));
});

module.exports = router;
