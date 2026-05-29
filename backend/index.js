// index.js
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = require('./db');

// 라우터 가져오기
const authRouter = require('./routes/auth');
const postsRouter = require('./routes/posts');
const commentsRouter = require('./routes/comments');
const studiesRouter = require('./routes/studies');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 8080;

// 미들웨어 설정
app.use(cors());
app.use(express.json());

// 라우터 등록
app.use('/api/auth', authRouter);
app.use('/api/posts', postsRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/studies', studiesRouter);
app.use('/api/admin', adminRouter);

// 기본 헬스 체크 경로
app.get('/', (req, res) => {
  res.send('SUDO 백엔드 API 서버가 활성화되어 있습니다.');
});

// 기본 관리자(admin) 계정 자동 초기화 함수
async function initializeAdmin() {
  try {
    const [existing] = await pool.query('SELECT member_id FROM members WHERE student_id = ?', ['admin']);
    if (existing.length === 0) {
      const hashedAdminPassword = await bcrypt.hash('admin', 10);
      await pool.query(
        `INSERT INTO members (student_id, name, password, email, phone_number, first_track, second_track, role_id) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`, // role_id = 1 (admin)
        ['admin', '관리자', hashedAdminPassword, 'admin@sudo.com', '010-0000-0000', 'AI응용학과', 'AI응용학과']
      );
      console.log('★ 기본 관리자 계정(admin / admin)이 성공적으로 데이터베이스에 생성되었습니다.');
    }
  } catch (error) {
    console.error('⚠️ 기본 관리자 계정 초기화 중 오류가 발생했습니다:', error);
  }
}

// 서버 실행 및 관리자 계정 초기화
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  await initializeAdmin();
});
