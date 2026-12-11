const express = require('express');
const db = require('../models/database');
const { generateId, formatResponse } = require('../utils/common');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// 获取场馆列表
router.get('/', (req, res) => {
  const { type, status } = req.query;
  let sql = 'SELECT * FROM venues WHERE 1=1';
  const params = [];
  if (type) { sql += ' AND type = ?'; params.push(type); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  sql += ' ORDER BY created_at DESC';

  const venues = db.prepare(sql).all(...params);
  res.json(formatResponse(0, 'ok', venues));
});

// 获取单个场馆详情
router.get('/:id', (req, res) => {
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.json(formatResponse(404, '场馆不存在'));
  res.json(formatResponse(0, 'ok', venue));
});

// 管理后台创建场馆
router.post('/', auth, requireRole(['admin']), (req, res) => {
  const { name, description, address, type, capacity, price_per_hour, open_time, close_time, image } = req.body;
  if (!name) return res.json(formatResponse(400, '场馆名称不能为空'));

  const id = generateId();
  db.prepare(
    `INSERT INTO venues (id, name, description, address, type, capacity, price_per_hour, open_time, close_time, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, name, description || '', address || '', type || 'sports', capacity || 50,
        price_per_hour || 0, open_time || '08:00', close_time || '22:00', image || '');

  res.json(formatResponse(0, '创建成功', { id }));
});

// 更新场馆
router.put('/:id', auth, requireRole(['admin']), (req, res) => {
  const { name, description, address, type, capacity, price_per_hour, open_time, close_time, status, image } = req.body;
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.json(formatResponse(404, '场馆不存在'));

  db.prepare(
    `UPDATE venues SET name=?, description=?, address=?, type=?, capacity=?, price_per_hour=?, open_time=?, close_time=?, status=?, image=? WHERE id=?`
  ).run(
    name ?? venue.name,
    description ?? venue.description,
    address ?? venue.address,
    type ?? venue.type,
    capacity ?? venue.capacity,
    price_per_hour ?? venue.price_per_hour,
    open_time ?? venue.open_time,
    close_time ?? venue.close_time,
    status ?? venue.status,
    image ?? venue.image,
    req.params.id
  );

  res.json(formatResponse(0, '更新成功'));
});

// 删除场馆
router.delete('/:id', auth, requireRole(['admin']), (req, res) => {
  db.prepare('DELETE FROM venues WHERE id = ?').run(req.params.id);
  res.json(formatResponse(0, '删除成功'));
});

module.exports = router;
