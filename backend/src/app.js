const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./models/database');
const { generateId } = require('./utils/common');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 种子数据
const seed = () => {
  const adminExist = db.prepare("SELECT id FROM users WHERE username = 'admin'").get();
  if (!adminExist) {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword || adminPassword.length < 12 || Buffer.byteLength(adminPassword, 'utf8') > 72) {
      throw new Error('Set ADMIN_PASSWORD to at least 12 characters and at most 72 bytes before the first start.');
    }
    const hash = bcrypt.hashSync(adminPassword, 10);
    db.prepare(
      'INSERT INTO users (id, username, password, nickname, role) VALUES (?, ?, ?, ?, ?)'
    ).run(generateId(), 'admin', hash, '超级管理员', 'admin');
    console.log('[seed] 已创建管理员账号 admin');
  }

  const venueCount = db.prepare('SELECT COUNT(*) as cnt FROM venues').get().cnt;
  if (venueCount === 0) {
    const venues = [
      ['羽毛球馆 A', '标准羽毛球场地4块', '北京市朝阳区体育中心1F', 'sports', 20, 80, '08:00', '22:00'],
      ['篮球场 B', '室内标准篮球场', '北京市朝阳区体育中心2F', 'sports', 30, 120, '08:00', '22:00'],
      ['乒乓球馆', '8张标准球台', '北京市海淀区文化中心', 'sports', 40, 40, '09:00', '21:00'],
      ['网球场', '室外硬地场地', '北京市海淀区公园内', 'sports', 10, 100, '07:00', '20:00'],
      ['健身房', '专业健身器械齐全', '北京市朝阳区商务中心B1', 'fitness', 50, 60, '06:00', '23:00'],
      ['瑜伽室', '安静舒适的瑜伽空间', '北京市朝阳区艺术中心3F', 'fitness', 25, 50, '08:00', '21:00'],
    ];
    const stmt = db.prepare(
      'INSERT INTO venues (id, name, description, address, type, capacity, price_per_hour, open_time, close_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const insertMany = db.transaction((list) => list.forEach(v => stmt.run(generateId(), ...v)));
    insertMany(venues);
    console.log('[seed] 创建示例场馆数据:', venues.length, '条');
  }
};
seed();

// 路由
app.use('/api/auth', require('./routes/auth'));
app.use('/api/venues', require('./routes/venues'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/stats', require('./routes/stats'));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ code: 500, message: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║   场馆预约管理系统 - 后端服务                  ║
║   http://localhost:${PORT}                         ║
║                                                ║
╚══════════════════════════════════════════════╝
  `);
});
