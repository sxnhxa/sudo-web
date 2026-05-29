// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');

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
app.use(cors({
  origin: true,
  credentials: true
}));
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

// 기본 스터디 모집글 데이터 자동 초기화 함수
async function initializeDefaultData() {
  try {
    // admin 계정이 존재하는지 확인하여 member_id 가져오기
    const [adminUser] = await pool.query('SELECT member_id FROM members WHERE student_id = ?', ['admin']);
    if (adminUser.length > 0) {
      const adminMemberId = adminUser[0].member_id;

      // posts 테이블에 study 카테고리의 글이 존재하는지 확인
      const [existingStudies] = await pool.query('SELECT post_id FROM posts WHERE category = "study"');
      if (existingStudies.length === 0) {
        const defaultStudies = [
          {
            title: 'Devops_git',
            content: 'Git의 고급 사용법과 브랜치 전략(Git Flow)을 시작으로, Docker 컨테이너라이제이션 및 GitHub Actions를 이용한 CI/CD 자동화 파이프라인을 구축해 봅니다. 실무 환경에 가까운 인프라 설계와 무중단 배포를 실습하며 개발과 운영을 통합하는 능력을 기릅니다.',
            status: '모집중'
          },
          {
            title: 'Physical_AI',
            content: '가상 세계를 넘어 실제 물리 공간과 연동되는 인공지능 기술을 연구합니다. 센서 기반의 모션 데이터 분석, 엣지 디바이스(Edge Device) 상에서의 가벼운 컴퓨터 비전 모델 구동 및 로봇 공학 제어의 기초 원리를 탐구하고 프로젝트를 만들어 봅니다.',
            status: '모집중'
          },
          {
            title: 'RAG_agent',
            content: '단순 질의응답을 넘어 최신 외부 정보를 효율적으로 탐색하고 답변을 구성하는 검색 증강 생성(RAG) 시스템을 구축합니다. 벡터 데이터베이스(Vector DB) 연동, 프롬프트 엔지니어링, 그리고 자율적으로 도구들을 호출하고 의사결정을 내리는 지능형 AI 에이전트를 실습합니다.',
            status: '모집중'
          },
          {
            title: 'CS_기초',
            content: '컴퓨터 사이언스의 가장 견고한 뼈대가 되는 핵심 이론을 학습합니다. 필수적인 자료구조와 대표적인 알고리즘(정렬, 탐색, 그래프) 분석은 물론, 운영체제(OS)의 가상 메모리 및 멀티스레드 동작 원리, 데이터베이스 트랜잭션, 그리고 컴퓨터 네트워크 프로토콜 기초를 꼼꼼히 정리합니다.',
            status: '모집중'
          }
        ];

        for (const study of defaultStudies) {
          await pool.query(
            `INSERT INTO posts (category, member_id, title, content, status) VALUES (?, ?, ?, ?, ?)`,
            ['study', adminMemberId, study.title, study.content, study.status]
          );
        }
        console.log('★ 기본 스터디 모집글 4개가 성공적으로 데이터베이스에 생성되었습니다.');
      }
    }
  } catch (error) {
    console.error('⚠️ 기본 데이터 초기화 중 오류가 발생했습니다:', error);
  }
}

// 서버 실행 및 관리자 계정/기본 데이터 초기화
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  await initializeAdmin();
  await initializeDefaultData();
});
