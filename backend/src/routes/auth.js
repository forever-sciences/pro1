const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../models/database');
const { generateId, generateToken, formatResponse } = require('../utils/common');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 注册
router.post('/register', (req, res) => {
  const { username, password, nickname, phone } = req.body;
  if (!username || !password) {
    return res.json(formatResponse(400, '用户名和密码不能为空'));
  }

  const exist = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exist) {
    return res.json(formatResponse(400, '用户名已存在'));
  }

  const hash = bcrypt.hashSync(password, 10);
  const id = generateId();
  db.prepare(
    'INSERT INTO users (id, username, password, nickname, phone, role) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, username, hash, nickname || username, phone || null, 'user');

  const token = generateToken({ id, username, role: 'user' });
  res.json(formatResponse(0, '注册成功', { token, user: { id, username, nickname: nickname || username, role: 'user' } }));
});

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.json(formatResponse(401, '用户名或密码错误'));
  }

  const token = generateToken({ id: user.id, username: user.username, role: user.role });
  res.json(formatResponse(0, '登录成功', {
    token,
    user: { id: user.id, username: user.username, nickname: user.nickname, phone: user.phone, role: user.role, avatar: user.avatar }
  }));
});

// 获取当前用户
router.get('/me', auth, (req, res) => {
  const user = db.prepare('SELECT id, username, nickname, phone, role, avatar, created_at FROM users WHERE id = ?').get(req.user.id);
  res.json(formatResponse(0, 'ok', user));
});

// 更新用户信息
router.put('/me', auth, (req, res) => {
  const { nickname, phone, avatar } = req.body;
  db.prepare('UPDATE users SET nickname = ?, phone = ?, avatar = ? WHERE id = ?')
    .run(nickname || null, phone || null, avatar || null, req.user.id);
  res.json(formatResponse(0, '更新成功'));
});

module.exports = router;
