// routes/studies.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

// 1. 스터디 신청 / 취소 토글 API (POST /api/studies/:id/apply)
router.post('/:id/apply', authenticateToken, async (req, res) => {
  const postId = req.params.id;
  const memberId = req.user.memberId;

  try {
    // ① 해당 게시글이 실재하는 스터디 모집글인지 검증
    const [posts] = await pool.query('SELECT post_id FROM posts WHERE post_id = ? AND category = "study"', [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 스터디 모집글입니다.' });
    }

    // ② 이미 신청했는지 여부 체크
    const [existing] = await pool.query(
      'SELECT application_id FROM study_applications WHERE post_id = ? AND member_id = ?',
      [postId, memberId]
    );

    if (existing.length > 0) {
      // ③ 이미 신청했으면 삭제 (신청 취소)
      await pool.query(
        'DELETE FROM study_applications WHERE post_id = ? AND member_id = ?',
        [postId, memberId]
      );
      return res.json({ applied: false, message: '신청이 취소되었습니다.' });
    } else {
      // ④ 신청하지 않았으면 데이터 추가 (신청 완료)
      await pool.query(
        'INSERT INTO study_applications (post_id, member_id) VALUES (?, ?)',
        [postId, memberId]
      );
      return res.status(201).json({ applied: true, message: '신청이 완료되었습니다.' });
    }

  } catch (error) {
    console.error('Study Apply Error:', error);
    return res.status(500).json({ message: '스터디 신청 처리 중 오류가 발생했습니다.' });
  }
});

// 2. 로그인한 유저가 신청한 스터디 리스트 조회 API (GET /api/studies/me/applied)
router.get('/me/applied', authenticateToken, async (req, res) => {
  const memberId = req.user.memberId;

  try {
    const [applications] = await pool.query(
      'SELECT post_id FROM study_applications WHERE member_id = ?',
      [memberId]
    );

    // 프론트엔드에서 편하게 includes를 사용할 수 있게 ID 배열로 반환 [101, 102, ...]
    const appliedIds = applications.map(app => app.post_id);

    return res.json(appliedIds);
  } catch (error) {
    console.error('Fetch Applied Studies Error:', error);
    return res.status(500).json({ message: '신청 정보 목록을 가져오는 도중 오류가 발생했습니다.' });
  }
});

module.exports = router;
