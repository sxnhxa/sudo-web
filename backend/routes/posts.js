// routes/posts.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

// 날짜 포맷 함수 (YYYY-MM-DD)
const formatDate = (dateVal) => {
  if (!dateVal) return null;
  // Date 객체인지 문자열인지 확인하여 가공
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal).split('T')[0];
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 1. 전체 게시글 목록 조회 (GET /api/posts)
router.get('/', async (req, res) => {
  const { category } = req.query;

  if (!category) {
    return res.status(400).json({ message: 'category 쿼리 파라미터가 필요합니다.' });
  }

  try {
    const [posts] = await pool.query(
      `SELECT p.*, m.name AS author_name, m.student_id AS author_student_id 
       FROM posts p 
       JOIN members m ON p.member_id = m.member_id 
       WHERE p.category = ? 
       ORDER BY p.created_at DESC`,
      [category]
    );

    const formattedPosts = posts.map(p => ({
      id: p.post_id,
      category: p.category,
      title: p.title,
      content: p.content,
      author: p.author_name,
      studentId: p.author_student_id,
      date: formatDate(p.created_at),
      status: p.status,
      startDate: formatDate(p.start_date),
      endDate: formatDate(p.end_date),
      viewCount: p.view_count
    }));

    return res.json(formattedPosts);
  } catch (error) {
    console.error('Fetch Posts Error:', error);
    return res.status(500).json({ message: '게시글 목록을 불러오는 도중 오류가 발생했습니다.' });
  }
});

// 2. 특정 게시글 상세 조회 (GET /api/posts/:id)
router.get('/:id', async (req, res) => {
  const postId = req.params.id;

  try {
    // ① 조회수 증가
    await pool.query('UPDATE posts SET view_count = view_count + 1 WHERE post_id = ?', [postId]);

    // ② 게시글 정보 조회
    const [posts] = await pool.query(
      `SELECT p.*, m.name AS author_name, m.student_id AS author_student_id 
       FROM posts p 
       JOIN members m ON p.member_id = m.member_id 
       WHERE p.post_id = ?`,
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 게시글입니다.' });
    }

    const p = posts[0];
    const formattedPost = {
      id: p.post_id,
      category: p.category,
      title: p.title,
      content: p.content,
      author: p.author_name,
      studentId: p.author_student_id,
      date: formatDate(p.created_at),
      status: p.status,
      startDate: formatDate(p.start_date),
      endDate: formatDate(p.end_date),
      viewCount: p.view_count
    };

    return res.json(formattedPost);
  } catch (error) {
    console.error('Fetch Post Detail Error:', error);
    return res.status(500).json({ message: '게시글 상세 정보를 불러오는 도중 오류가 발생했습니다.' });
  }
});

// 3. 신규 게시글 작성 (POST /api/posts)
router.post('/', authenticateToken, async (req, res) => {
  const { category, title, content, status, startDate, endDate } = req.body;
  const memberId = req.user.memberId; // 미들웨어에서 해석된 유저 PK

  if (!category || !title || !content) {
    return res.status(400).json({ message: '카테고리, 제목, 내용은 필수 입력 항목입니다.' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO posts (category, member_id, title, content, status, start_date, end_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        category, 
        memberId, 
        title, 
        content, 
        status || '모집중', 
        startDate || null, 
        endDate || null
      ]
    );

    return res.status(201).json({ 
      message: '게시글이 성공적으로 등록되었습니다.',
      postId: result.insertId
    });
  } catch (error) {
    console.error('Create Post Error:', error);
    return res.status(500).json({ message: '게시글 등록 도중 오류가 발생했습니다.' });
  }
});

// 4. 게시글 수정 (PUT /api/posts/:id)
router.put('/:id', authenticateToken, async (req, res) => {
  const postId = req.params.id;
  const { title, content, status, startDate, endDate } = req.body;
  const { memberId, role } = req.user;

  try {
    // ① 글이 존재하는지, 작성자가 맞는지(또는 관리자인지) 체크
    const [posts] = await pool.query('SELECT member_id FROM posts WHERE post_id = ?', [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 게시글입니다.' });
    }

    const postOwnerId = posts[0].member_id;
    if (postOwnerId !== memberId && role !== 'admin') {
      return res.status(403).json({ message: '본인의 게시글만 수정할 수 있습니다.' });
    }

    // ② 글 수정 쿼리
    await pool.query(
      `UPDATE posts 
       SET title = ?, content = ?, status = ?, start_date = ?, end_date = ? 
       WHERE post_id = ?`,
      [
        title, 
        content, 
        status || '모집중', 
        startDate || null, 
        endDate || null, 
        postId
      ]
    );

    return res.json({ message: '게시글이 성공적으로 수정되었습니다.' });
  } catch (error) {
    console.error('Update Post Error:', error);
    return res.status(500).json({ message: '게시글 수정 도중 오류가 발생했습니다.' });
  }
});

// 5. 게시글 삭제 (DELETE /api/posts/:id)
router.delete('/:id', authenticateToken, async (req, res) => {
  const postId = req.params.id;
  const { memberId, role } = req.user;

  try {
    // ① 글이 존재하는지, 작성자가 맞는지(또는 관리자인지) 체크
    const [posts] = await pool.query('SELECT member_id FROM posts WHERE post_id = ?', [postId]);
    if (posts.length === 0) {
      return res.status(404).json({ message: '존재하지 않는 게시글입니다.' });
    }

    const postOwnerId = posts[0].member_id;
    if (postOwnerId !== memberId && role !== 'admin') {
      return res.status(403).json({ message: '본인의 게시글만 삭제할 수 있습니다.' });
    }

    // ② 글 삭제
    await pool.query('DELETE FROM posts WHERE post_id = ?', [postId]);

    return res.json({ message: '게시글이 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('Delete Post Error:', error);
    return res.status(500).json({ message: '게시글 삭제 도중 오류가 발생했습니다.' });
  }
});

module.exports = router;
