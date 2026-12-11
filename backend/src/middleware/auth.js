const { verifyToken, formatResponse } = require('../utils/common');

const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(formatResponse(401, '未登录或token无效'));
  }

  const token = authHeader.split(' ')[1];
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json(formatResponse(401, 'token已过期，请重新登录'));
  }

  req.user = user;
  next();
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(formatResponse(401, '未登录'));
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json(formatResponse(403, '权限不足'));
    }
    next();
  };
};

module.exports = { auth, requireRole };
