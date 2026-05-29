// routes/admin.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// 모든 라우트에서 토큰 검증 및 admin 역할 확인 필수 적용
router.use(authenticateToken);
router.use(requireRole('admin'));

// 1. 일반 회원 목록 조회 API (GET /api/admin/members)
router.get('/members', async (req, res) => {
  try {
    const [members] = await pool.query(
      `SELECT member_id, student_id, name, email, phone_number, first_track, second_track 
       FROM members 
       WHERE student_id != 'admin' 
       ORDER BY member_id DESC`
    );

    const formattedMembers = members.map(m => ({
      studentId: m.student_id,
      name: m.name,
      email: m.email,
      phone: m.phone_number,
      track1: m.first_track,
      track2: m.second_track
    }));

    return res.json(formattedMembers);
  } catch (error) {
    console.error('Admin Fetch Members Error:', error);
    return res.status(500).json({ message: '회원 목록을 불러오는 도중 오류가 발생했습니다.' });
  }
});

// 2. 특정 회원 강제 탈퇴 API (DELETE /api/admin/members/:studentId)
router.delete('/members/:studentId', async (req, res) => {
  const { studentId } = req.params;

  if (studentId === 'admin') {
    return res.status(400).json({ message: '관리자 본인 계정은 탈퇴 처리할 수 없습니다.' });
  }

  try {
    const [result] = await pool.query('DELETE FROM members WHERE student_id = ?', [studentId]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '존재하지 않는 회원 학번입니다.' });
    }

    return res.json({ message: '회원이 성공적으로 강제 탈퇴 처리되었습니다.' });
  } catch (error) {
    console.error('Admin Delete Member Error:', error);
    return res.status(500).json({ message: '회원 탈퇴 처리 중 오류가 발생했습니다.' });
  }
});

// 3. 특정 스터디 모집글의 신청자 명단 조회 API (GET /api/admin/studies/:postId/applicants)
router.get('/studies/:postId/applicants', async (req, res) => {
  const postId = req.params.postId;

  try {
    // ① 스터디가 실제로 존재하는지 체크
    const [posts] = await pool.query('SELECT post_id, title FROM posts WHERE post_id = ? AND category = "study"', [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 스터디 모집글입니다.' });
    }

    // ② 해당 스터디에 매핑된 신청자 정보 로드
    const [applicants] = await pool.query(
      `SELECT m.member_id, m.student_id, m.name, m.email, m.phone_number, m.first_track, m.second_track 
       FROM study_applications sa
       JOIN members m ON sa.member_id = m.member_id
       WHERE sa.post_id = ?
       ORDER BY sa.applied_at ASC`,
      [postId]
    );

    const formattedApplicants = applicants.map(app => ({
      studentId: app.student_id,
      name: app.name,
      email: app.email,
      phone: app.phone_number,
      track1: app.first_track,
      track2: app.second_track
    }));

    return res.json(formattedApplicants);
  } catch (error) {
    console.error('Admin Fetch Applicants Error:', error);
    return res.status(500).json({ message: '스터디 신청인원 명단을 가져오는 도중 오류가 발생했습니다.' });
  }
});

module.exports = router;
