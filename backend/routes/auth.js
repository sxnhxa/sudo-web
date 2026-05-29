// routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

// 1. 회원가입 API (POST /api/auth/signup)
router.post('/signup', async (req, res) => {
  const { studentId, name, password, email, phone, track1, track2 } = req.body;

  // 필수 데이터 유효성 검사
  if (!studentId || !name || !password || !email || !phone) {
    return res.status(400).json({ message: '필수 입력 항목이 누락되었습니다.' });
  }

  try {
    // ① 학번 중복 체크
    const [existing] = await pool.query('SELECT member_id FROM members WHERE student_id = ?', [studentId]);
    if (existing.length > 0) {
      return res.status(400).json({ message: '이미 가입된 학번입니다.' });
    }

    // ② 비밀번호 해싱 (암호화)
    const hashedPassword = await bcrypt.hash(password, 10);

    // ③ DB에 신규 회원 삽입 (기본 role_id = 2 : 일반회원)
    await pool.query(
      `INSERT INTO members (student_id, name, password, email, phone_number, first_track, second_track, role_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 2)`,
      [studentId, name, hashedPassword, email, phone, track1 || null, track2 || null]
    );

    return res.status(201).json({ message: '회원가입이 완료되었습니다.' });
  } catch (error) {
    console.error('Signup Error:', error);
    return res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
});

// 2. 로그인 API (POST /api/auth/login)
router.post('/login', async (req, res) => {
  const { studentId, password } = req.body;

  if (!studentId || !password) {
    return res.status(400).json({ message: '학번과 비밀번호를 입력해주세요.' });
  }

  try {
    // ① 사용자 및 권한 정보 가져오기
    const [users] = await pool.query(
      `SELECT m.*, r.role_name 
       FROM members m 
       JOIN roles r ON m.role_id = r.role_id 
       WHERE m.student_id = ?`,
      [studentId]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: '존재하지 않는 학번이거나 비밀번호가 일치하지 않습니다.' });
    }

    const user = users[0];

    // ② 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '존재하지 않는 학번이거나 비밀번호가 일치하지 않습니다.' });
    }

    // ③ JWT 토큰 발급
    const jwtSecret = process.env.JWT_SECRET || 'sudo_fallback_secret_key_13579';
    const token = jwt.sign(
      { 
        memberId: user.member_id, 
        studentId: user.student_id, 
        role: user.role_name 
      }, 
      jwtSecret, 
      { expiresIn: '1d' } // 1일 동안 유효
    );

    // ④ 성공 시 클라이언트에게 유저 세션 정보 반환
    return res.json({
      token,
      user: {
        studentId: user.student_id,
        name: user.name,
        email: user.email,
        phone: user.phone_number,
        track1: user.first_track,
        track2: user.second_track,
        role: user.role_name
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
});

module.exports = router;
