// routes/comments.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

// 날짜 포맷 함수 (YYYY-MM-DD)
const formatDate = (dateVal) => {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal).split('T')[0];
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 1. 특정 게시글의 댓글 조회 (GET /api/comments?postId=...)
router.get('/', async (req, res) => {
  const { postId } = req.query;

  if (!postId) {
    return res.status(400).json({ message: 'postId 쿼리 파라미터가 필요합니다.' });
  }

  try {
    const [comments] = await pool.query(
      `SELECT c.*, m.name AS author_name, m.student_id AS author_student_id 
       FROM comments c 
       JOIN members m ON c.member_id = m.member_id 
       WHERE c.post_id = ? 
       ORDER BY c.created_at DESC`,
      [postId]
    );

    const formattedComments = comments.map(c => ({
      id: c.comment_id,
      postId: c.post_id,
      content: c.content,
      author: c.author_name,
      studentId: c.author_student_id,
      date: formatDate(c.created_at)
    }));

    return res.json(formattedComments);
  } catch (error) {
    console.error('Fetch Comments Error:', error);
    return res.status(500).json({ message: '댓글 목록을 가져오는 도중 오류가 발생했습니다.' });
  }
});

// 2. 신규 댓글 작성 (POST /api/comments)
router.post('/', authenticateToken, async (req, res) => {
  const { postId, content } = req.body;
  const memberId = req.user.memberId;

  if (!postId || !content) {
    return res.status(400).json({ message: 'postId와 내용은 필수 항목입니다.' });
  }

  try {
    // ① 원본 게시글이 존재하는지 확인
    const [posts] = await pool.query('SELECT post_id FROM posts WHERE post_id = ?', [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 게시글입니다.' });
    }

    // ② 댓글 삽입
    const [result] = await pool.query(
      'INSERT INTO comments (post_id, member_id, content) VALUES (?, ?, ?)',
      [postId, memberId, content]
    );

    return res.status(201).json({
      message: '댓글이 성공적으로 등록되었습니다.',
      commentId: result.insertId
    });
  } catch (error) {
    console.error('Create Comment Error:', error);
    return res.status(500).json({ message: '댓글을 등록하는 도중 오류가 발생했습니다.' });
  }
});

// 3. 댓글 수정 (PUT /api/comments/:id)
router.put('/:id', authenticateToken, async (req, res) => {
  const commentId = req.params.id;
  const { content } = req.body;
  const memberId = req.user.memberId;

  if (!content) {
    return res.status(400).json({ message: '댓글 내용을 입력해주세요.' });
  }

  try {
    // ① 댓글 존재 및 작성자 체크
    const [comments] = await pool.query('SELECT member_id FROM comments WHERE comment_id = ?', [commentId]);
    if (comments.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 댓글입니다.' });
    }

    if (comments[0].member_id !== memberId) {
      return res.status(403).json({ message: '본인의 댓글만 수정할 수 있습니다.' });
    }

    // ② 댓글 업데이트
    await pool.query('UPDATE comments SET content = ? WHERE comment_id = ?', [content, commentId]);

    return res.json({ message: '댓글이 성공적으로 수정되었습니다.' });
  } catch (error) {
    console.error('Update Comment Error:', error);
    return res.status(500).json({ message: '댓글 수정 도중 오류가 발생했습니다.' });
  }
});

// 4. 댓글 삭제 (DELETE /api/comments/:id)
router.delete('/:id', authenticateToken, async (req, res) => {
  const commentId = req.params.id;
  const { memberId, role } = req.user;

  try {
    // ① 댓글 존재 및 권한 체크
    const [comments] = await pool.query('SELECT member_id FROM comments WHERE comment_id = ?', [commentId]);
    if (comments.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 댓글입니다.' });
    }

    const commentOwnerId = comments[0].member_id;
    if (commentOwnerId !== memberId && role !== 'admin') {
      return res.status(403).json({ message: '본인의 댓글만 삭제할 수 있습니다.' });
    }

    // ② 댓글 삭제
    await pool.query('DELETE FROM comments WHERE comment_id = ?', [commentId]);

    return res.json({ message: '댓글이 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('Delete Comment Error:', error);
    return res.status(500).json({ message: '댓글 삭제 도중 오류가 발생했습니다.' });
  }
});

module.exports = router;
