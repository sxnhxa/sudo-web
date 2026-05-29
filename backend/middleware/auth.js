// middleware/auth.js
const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Authorization: Bearer <token> 형식이므로 Bearer 문자열 제거
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: '인증 토큰이 누락되었습니다. 로그인이 필요합니다.' });
  }

  const jwtSecret = process.env.JWT_SECRET || 'sudo_fallback_secret_key_13579';

  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) {
      return res.status(403).json({ message: '유효하지 않거나 만료된 토큰입니다.' });
    }
    // 해독된 유저 정보 (memberId, studentId, role)를 req.user에 삽입
    req.user = user;
    next();
  });
};

// 특정 권한(예: admin)을 요구하는 미들웨어
const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: '이 작업을 수행할 권한이 없습니다.' });
    }
    next();
  };
};

module.exports = { authenticateToken, requireRole };
