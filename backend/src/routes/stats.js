const express = require('express');
const db = require('../models/database');
const { formatResponse } = require('../utils/common');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// 仪表盘统计
router.get('/dashboard', auth, requireRole(['admin']), (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const totalUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt;
  const totalVenues = db.prepare('SELECT COUNT(*) as cnt FROM venues').get().cnt;
  const totalBookings = db.prepare('SELECT COUNT(*) as cnt FROM bookings').get().cnt;
  const todayBookings = db.prepare("SELECT COUNT(*) as cnt FROM bookings WHERE date = ? AND status IN ('pending','confirmed')").get(today).cnt;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total_price),0) as sum FROM bookings WHERE status IN ('confirmed','completed')").get().sum;

  res.json(formatResponse(0, 'ok', {
    totalUsers, totalVenues, totalBookings, todayBookings, totalRevenue
  }));
});

// 近7天预约趋势
router.get('/trend/week', auth, requireRole(['admin']), (req, res) => {
  const results = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const cnt = db.prepare("SELECT COUNT(*) as cnt FROM bookings WHERE date = ? AND status IN ('pending','confirmed','completed')").get(dateStr).cnt;
    const revenue = db.prepare("SELECT COALESCE(SUM(total_price),0) as sum FROM bookings WHERE date = ? AND status IN ('confirmed','completed')").get(dateStr).sum;
    results.push({ date: dateStr, count: cnt, revenue });
  }
  res.json(formatResponse(0, 'ok', results));
});

// 场馆预约排名
router.get('/venue/ranking', auth, requireRole(['admin']), (req, res) => {
  const rows = db.prepare(`
    SELECT v.name, COUNT(b.id) as count, COALESCE(SUM(b.total_price),0) as revenue
    FROM venues v LEFT JOIN bookings b ON v.id = b.venue_id AND b.status IN ('pending','confirmed','completed')
    GROUP BY v.id ORDER BY count DESC LIMIT 10
  `).all();
  res.json(formatResponse(0, 'ok', rows));
});

// 用户列表（管理员）
router.get('/users', auth, requireRole(['admin']), (req, res) => {
  const users = db.prepare('SELECT id, username, nickname, phone, role, created_at FROM users ORDER BY created_at DESC').all();
  res.json(formatResponse(0, 'ok', users));
});

module.exports = router;
