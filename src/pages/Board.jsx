import { useState } from 'react';
import { FaEdit } from 'react-icons/fa';

export default function Board({ currentTab = 'qna', setCurrentPage, user, isLoggedIn, initialPostTitle, clearInitialPostTitle, initialPostAction }) {
  // 마운트 시점에 초기 포스트를 미리 찾음
  const initialSelected = (() => {
    if (initialPostTitle) {
      const key = currentTab === 'qna' ? 'sudo_qna_posts' : currentTab === 'recruitment' ? 'sudo_recruit_posts' : 'sudo_study_posts';
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return parsed.find(post => post.title === initialPostTitle) || null;
        } catch {
          return null;
        }
      }
    }
    return null;
  })();

  const [viewMode, setViewMode] = useState(() => {
    if (initialPostAction === 'write') return 'write';
    if (initialSelected) {
      if (initialPostAction === 'edit') return 'edit';
      return 'detail';
    }
    return 'list';
  });
  const [writeTitle, setWriteTitle] = useState('');
  const [writeContent, setWriteContent] = useState('');
  const [recruitStatus, setRecruitStatus] = useState('모집중'); // '모집중' or '모집종료'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPost, setSelectedPost] = useState(initialSelected);
  const [posts, setPosts] = useState(() => {
    const key = currentTab === 'qna'
      ? 'sudo_qna_posts'
      : currentTab === 'recruitment'
        ? 'sudo_recruit_posts'
        : 'sudo_study_posts';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        let parsed = JSON.parse(saved);
        let migrated = false;
        parsed = parsed.map(post => {
          if (post.title && post.title.endsWith(' 스터디원 모집')) {
            migrated = true;
            return { ...post, title: post.title.replace(' 스터디원 모집', '') };
          }
          return post;
        });
        if (migrated) {
          localStorage.setItem(key, JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {
        console.error('Failed to parse posts from localStorage', e);
      }
    }
    
    if (currentTab === 'study') {
      const defaultStudyPosts = [
        {
          id: 1,
          title: 'Devops_git',
          content: 'Git의 고급 사용법과 브랜치 전략(Git Flow)을 시작으로, Docker 컨테이너라이제이션 및 GitHub Actions를 이용한 CI/CD 자동화 파이프라인을 구축해 봅니다. 실무 환경에 가까운 인프라 설계와 무중단 배포를 실습하며 개발과 운영을 통합하는 능력을 기릅니다.',
          author: '관리자',
          studentId: 'admin',
          date: '2026-05-27',
          status: '모집중'
        },
        {
          id: 2,
          title: 'Physical_AI',
          content: '가상 세계를 넘어 실제 물리 공간과 연동되는 인공지능 기술을 연구합니다. 센서 기반의 모션 데이터 분석, 엣지 디바이스(Edge Device) 상에서의 가벼운 컴퓨터 비전 모델 구동 및 로봇 공학 제어의 기초 원리를 탐구하고 프로젝트를 만들어 봅니다.',
          author: '관리자',
          studentId: 'admin',
          date: '2026-05-27',
          status: '모집중'
        },
        {
          id: 3,
          title: 'RAG_agent',
          content: '단순 질의응답을 넘어 최신 외부 정보를 효율적으로 탐색하고 답변을 구성하는 검색 증강 생성(RAG) 시스템을 구축합니다. 벡터 데이터베이스(Vector DB) 연동, 프롬프트 엔지니어링, 그리고 자율적으로 도구들을 호출하고 의사결정을 내리는 지능형 AI 에이전트를 실습합니다.',
          author: '관리자',
          studentId: 'admin',
          date: '2026-05-27',
          status: '모집중'
        },
        {
          id: 4,
          title: 'CS_기초',
          content: '컴퓨터 사이언스의 가장 견고한 뼈대가 되는 핵심 이론을 학습합니다. 필수적인 자료구조와 대표적인 알고리즘(정렬, 탐색, 그래프) 분석은 물론, 운영체제(OS)의 가상 메모리 및 멀티스레드 동작 원리, 데이터베이스 트랜잭션, 그리고 컴퓨터 네트워크 프로토콜 기초를 꼼꼼히 정리합니다.',
          author: '관리자',
          studentId: 'admin',
          date: '2026-05-27',
          status: '모집중'
        }
      ];
      localStorage.setItem('sudo_study_posts', JSON.stringify(defaultStudyPosts));
      return defaultStudyPosts;
    }
    return [];
  });

  // 수정용 임시 상태
  const [editTitle, setEditTitle] = useState(initialSelected ? initialSelected.title : '');
  const [editContent, setEditContent] = useState(initialSelected ? initialSelected.content : '');
  const [editStatus, setEditStatus] = useState(initialSelected && initialSelected.status ? initialSelected.status : '모집중');
  const [editStartDate, setEditStartDate] = useState(initialSelected ? (initialSelected.startDate || '') : '');
  const [editEndDate, setEditEndDate] = useState(initialSelected ? (initialSelected.endDate || '') : '');

  // 댓글 상태
  const [comments, setComments] = useState(() => {
    if (initialPostTitle) {
      const key = currentTab === 'qna' ? 'sudo_qna_posts' : currentTab === 'recruitment' ? 'sudo_recruit_posts' : 'sudo_study_posts';
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const found = parsed.find(post => post.title === initialPostTitle);
          if (found) {
            const commentKey = `sudo_comments_${found.id}`;
            const savedComments = localStorage.getItem(commentKey);
            if (savedComments) {
              return JSON.parse(savedComments);
            }
          }
        } catch {
          // ignore
        }
      }
    }
    return [];
  });
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  // 신청한 스터디 ID 리스트
  const [appliedStudies, setAppliedStudies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sudo_applied_studies') || '[]');
    } catch {
      return [];
    }
  });

  // 작성자 권한 여부
  const isAuthor = !!(isLoggedIn && user && selectedPost && user.studentId === selectedPost.studentId);

  const handleApplyToggle = (postId) => {
    if (!isLoggedIn) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }

    let updated;
    const isCurrentlyApplied = appliedStudies.includes(postId);

    if (isCurrentlyApplied) {
      if (window.confirm('신청을 취소하시겠습니까?')) {
        updated = appliedStudies.filter(id => id !== postId);
        localStorage.setItem('sudo_applied_studies', JSON.stringify(updated));
        setAppliedStudies(updated);

        // 전체 신청 목록에서도 제거
        const apps = JSON.parse(localStorage.getItem('sudo_study_applications') || '{}');
        if (apps[postId]) {
          apps[postId] = apps[postId].filter(id => id !== user.studentId);
          localStorage.setItem('sudo_study_applications', JSON.stringify(apps));
        }

        alert('신청이 취소되었습니다.');
      }
    } else {
      updated = [...appliedStudies, postId];
      localStorage.setItem('sudo_applied_studies', JSON.stringify(updated));
      setAppliedStudies(updated);

      // 전체 신청 목록에 추가
      const apps = JSON.parse(localStorage.getItem('sudo_study_applications') || '{}');
      if (!apps[postId]) {
        apps[postId] = [];
      }
      if (!apps[postId].includes(user.studentId)) {
        apps[postId].push(user.studentId);
      }
      localStorage.setItem('sudo_study_applications', JSON.stringify(apps));

      alert('신청되었습니다.');
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!isLoggedIn || !user) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }
    if (!commentText.trim()) return;

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const currentDateString = `${year}-${month}-${day}`;

    const newComment = {
      id: Date.now(),
      author: user.name,
      studentId: user.studentId,
      content: commentText,
      date: currentDateString,
    };

    const updatedComments = [newComment, ...comments];
    const key = `sudo_comments_${selectedPost.id}`;
    localStorage.setItem(key, JSON.stringify(updatedComments));
    setComments(updatedComments);
    setCommentText('');
  };

  const handleCommentDelete = (commentId) => {
    if (!window.confirm('댓글을 삭제하시겠습니까?')) return;
    const updatedComments = comments.filter((comment) => comment.id !== commentId);
    const key = `sudo_comments_${selectedPost.id}`;
    localStorage.setItem(key, JSON.stringify(updatedComments));
    setComments(updatedComments);
  };

  const handleCommentEditStart = (comment) => {
    setEditingCommentId(comment.id);
    setEditingCommentText(comment.content);
  };

  const handleCommentEditCancel = () => {
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleCommentEditSubmit = (e, commentId) => {
    e.preventDefault();
    if (!editingCommentText.trim()) return;

    const updatedComments = comments.map((comment) =>
      comment.id === commentId ? { ...comment, content: editingCommentText } : comment
    );

    const key = `sudo_comments_${selectedPost.id}`;
    localStorage.setItem(key, JSON.stringify(updatedComments));
    setComments(updatedComments);
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleTabChange = (tab) => {
    setViewMode('list');
    setWriteTitle('');
    setWriteContent('');
    setRecruitStatus('모집중');
    setStartDate('');
    setEndDate('');
    setSelectedPost(null);
    setEditTitle('');
    setEditContent('');
    setEditStatus('모집중');
    setEditStartDate('');
    setEditEndDate('');
    setEditingCommentId(null);
    setEditingCommentText('');
    if (clearInitialPostTitle) {
      clearInitialPostTitle();
    }
    if (setCurrentPage) {
      setCurrentPage(tab);
    }
  };

  const handleWriteClick = () => {
    if (!isLoggedIn) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }
    setViewMode('write');
  };

  const handleCancelClick = () => {
    if (viewMode === 'edit') {
      setViewMode('detail');
      return;
    }
    setViewMode('list');
    setWriteTitle('');
    setWriteContent('');
    setRecruitStatus('모집중');
    setStartDate('');
    setEndDate('');
    setSelectedPost(null);
    setEditTitle('');
    setEditContent('');
    setEditStatus('모집중');
    setEditStartDate('');
    setEditEndDate('');
    setComments([]);
    setEditingCommentId(null);
    setEditingCommentText('');
    if (clearInitialPostTitle) {
      clearInitialPostTitle();
    }
  };

  const handlePostClick = (post) => {
    setSelectedPost(post);
    setViewMode('detail');
    setEditingCommentId(null);
    setEditingCommentText('');
    if (clearInitialPostTitle) {
      clearInitialPostTitle();
    }

    const key = `sudo_comments_${post.id}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setComments(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse comments', e);
        setComments([]);
      }
    } else {
      setComments([]);
    }
  };

  const handleEditClick = () => {
    if (!selectedPost) return;
    setEditTitle(selectedPost.title);
    setEditContent(selectedPost.content);
    if (selectedPost.status) {
      setEditStatus(selectedPost.status);
    }
    setEditStartDate(selectedPost.startDate || '');
    setEditEndDate(selectedPost.endDate || '');
    setViewMode('edit');
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!selectedPost) return;

    const updatedPost = {
      ...selectedPost,
      title: editTitle,
      content: editContent,
    };

    if (currentTab === 'recruitment' || currentTab === 'study') {
      updatedPost.status = editStatus;
    }

    if (currentTab === 'recruitment') {
      updatedPost.startDate = editStartDate;
      updatedPost.endDate = editEndDate;
    }

    const updatedPosts = posts.map((post) =>
      post.id === selectedPost.id ? updatedPost : post
    );

    const key = currentTab === 'qna'
      ? 'sudo_qna_posts'
      : currentTab === 'recruitment'
        ? 'sudo_recruit_posts'
        : 'sudo_study_posts';
    localStorage.setItem(key, JSON.stringify(updatedPosts));
    setPosts(updatedPosts);
    setSelectedPost(updatedPost);
    setViewMode('detail');
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleDeleteClick = () => {
    if (!selectedPost) return;
    if (!window.confirm('정말 삭제하시겠습니까?')) return;

    const updatedPosts = posts.filter((post) => post.id !== selectedPost.id);
    const key = currentTab === 'qna'
      ? 'sudo_qna_posts'
      : currentTab === 'recruitment'
        ? 'sudo_recruit_posts'
        : 'sudo_study_posts';
    localStorage.setItem(key, JSON.stringify(updatedPosts));
    setPosts(updatedPosts);
    setSelectedPost(null);
    setViewMode('list');
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLoggedIn || !user) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const currentDateString = `${year}-${month}-${day}`;

    const newPost = {
      id: Date.now(),
      title: writeTitle,
      content: writeContent,
      author: user.name,
      studentId: user.studentId,
      date: currentDateString,
    };

    if (currentTab === 'recruitment' || currentTab === 'study') {
      newPost.status = recruitStatus; // '모집중' or '모집종료'
    }

    if (currentTab === 'recruitment') {
      newPost.startDate = startDate;
      newPost.endDate = endDate;
    }

    const updatedPosts = [newPost, ...posts];
    const key = currentTab === 'qna'
      ? 'sudo_qna_posts'
      : currentTab === 'recruitment'
        ? 'sudo_recruit_posts'
        : 'sudo_study_posts';
    localStorage.setItem(key, JSON.stringify(updatedPosts));
    setPosts(updatedPosts);

    setViewMode('list');
    setWriteTitle('');
    setWriteContent('');
    setRecruitStatus('모집중');
    setStartDate('');
    setEndDate('');
    setSelectedPost(null);
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  return (
    <div className="board-section">
      <div className="board-layout">

        {/* 좌측 사이드바 탭 메뉴 */}
        <aside className="board-sidebar">
          <div className="sidebar-title">게시판</div>
          <nav className="sidebar-nav">
            <button
              onClick={() => handleTabChange('qna')}
              className={`sidebar-tab-btn ${currentTab === 'qna' ? 'active' : ''}`}
            >
              Q&A
              {currentTab === 'qna' && <span className="tab-arrow"> &gt;</span>}
            </button>
            <button
              onClick={() => handleTabChange('recruitment')}
              className={`sidebar-tab-btn ${currentTab === 'recruitment' ? 'active' : ''}`}
            >
              공모전 / 헤커톤 모집
              {currentTab === 'recruitment' && <span className="tab-arrow"> &gt;</span>}
            </button>
            <button
              onClick={() => handleTabChange('study')}
              className={`sidebar-tab-btn ${currentTab === 'study' ? 'active' : ''}`}
            >
              스터디
              {currentTab === 'study' && <span className="tab-arrow"> &gt;</span>}
            </button>
          </nav>
        </aside>

        {/* 우측 메인 콘텐츠 카드 */}
        <main className="board-content-card">
          {viewMode === 'list' ? (
            <>
              <div className="board-header">
                <h2 className="board-title">
                  {currentTab === 'qna'
                    ? 'Q&A 질문 게시판'
                    : currentTab === 'recruitment'
                      ? '공모전 / 해커톤 모집'
                      : '스터디'}
                </h2>
                {currentTab !== 'study' && (
                  <button className="board-write-btn" onClick={handleWriteClick}>
                    <FaEdit className="write-icon" /> 글쓰기
                  </button>
                )}
              </div>

              <div className="board-list-container">
                {currentTab === 'qna' ? (
                  // Q&A 리스트 렌더링
                  <div className="qna-list">
                    {posts.length === 0 ? (
                      <div className="board-empty">등록된 질문이 없습니다.</div>
                    ) : (
                      posts.map((item) => (
                        <div
                          key={item.id}
                          className="board-item-card"
                          onClick={() => handlePostClick(item)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="item-main">
                            <h3 className="item-title">{item.title}</h3>
                            <div className="item-meta">
                              <span className="meta-author">
                                {item.author}
                              </span>
                              <span className="meta-divider">|</span>
                              <span className="meta-date">{item.date}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  // 모집 및 스터디 리스트 렌더링
                  <div className="recruitment-list">
                    {posts.length === 0 ? (
                      <div className="board-empty">
                        {currentTab === 'recruitment' ? '진행 중인 모집이 없습니다.' : '진행 중인 스터디 모집이 없습니다.'}
                      </div>
                    ) : (
                      posts.map((item) => (
                        <div
                          key={item.id}
                          className={`board-item-card recruit-card ${currentTab === 'study' ? 'study-item-card' : ''}`}
                          onClick={() => handlePostClick(item)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="item-main">
                            <div className="recruit-header">
                              <span className={`status-tag ${item.status === '모집중' ? 'status-open' : 'status-closed'}`}>
                                {item.status}
                              </span>
                            </div>
                            <h3 className="item-title">{item.title}</h3>
                            <div className="item-meta">
                              {currentTab !== 'study' && (
                                <>
                                  <span className="meta-author">
                                    {item.author}
                                  </span>
                                  <span className="meta-divider">|</span>
                                </>
                              )}
                              {currentTab === 'recruitment' && item.startDate && item.endDate ? (
                                <span className="meta-date">{item.startDate} ~ {item.endDate}</span>
                              ) : (
                                <span className="meta-date">{item.date}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </>
          ) : viewMode === 'write' ? (
            // 글쓰기 폼 UI
            <div className="board-write-container">
              <div className="board-header">
                <h2 className="board-title">
                  {currentTab === 'qna'
                    ? 'Q&A 질문 작성'
                    : currentTab === 'recruitment'
                      ? '공모전 / 해커톤 모집 등록'
                      : '스터디 모집 등록'}
                </h2>
              </div>

              <form className="board-write-form" onSubmit={handleSubmit}>
                <div className="write-input-group title-row">
                  <input
                    type="text"
                    placeholder="제목을 입력하세요."
                    value={writeTitle}
                    onChange={(e) => setWriteTitle(e.target.value)}
                    className="board-input title-input"
                    required
                  />
                  {(currentTab === 'recruitment' || currentTab === 'study') && (
                    <select
                      value={recruitStatus}
                      onChange={(e) => setRecruitStatus(e.target.value)}
                      className="board-status-select"
                    >
                      <option value="모집중">모집중</option>
                      <option value="모집종료">모집종료</option>
                    </select>
                  )}
                </div>

                {currentTab === 'recruitment' && (
                  <div className="write-input-group date-range-group" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <label style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: '600' }}>모집 기간:</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="board-input date-input"
                      required
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>~</span>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="board-input date-input"
                      required
                    />
                  </div>
                )}

                <div className="write-input-group">
                  <textarea
                    placeholder="내용을 입력하세요. (상세 입력 필드는 다음 단계에 연동됩니다.)"
                    value={writeContent}
                    onChange={(e) => setWriteContent(e.target.value)}
                    className="board-textarea"
                    rows="12"
                    required
                  />
                </div>

                <div className="write-form-buttons">
                  <button type="button" className="board-cancel-btn" onClick={handleCancelClick}>
                    취소
                  </button>
                  <button type="submit" className="board-submit-btn">
                    등록
                  </button>
                </div>
              </form>
            </div>
          ) : viewMode === 'edit' ? (
            // 글수정 폼 UI
            <div className="board-write-container">
              <div className="board-header">
                <h2 className="board-title">
                  {currentTab === 'qna'
                    ? 'Q&A 질문 수정'
                    : currentTab === 'recruitment'
                      ? '공모전 / 해커톤 모집 수정'
                      : '스터디 모집 수정'}
                </h2>
              </div>

              <form className="board-write-form" onSubmit={handleEditSubmit}>
                <div className="write-input-group title-row">
                  <input
                    type="text"
                    placeholder="제목을 입력하세요."
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="board-input title-input"
                    required
                  />
                  {(currentTab === 'recruitment' || currentTab === 'study') && (
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="board-status-select"
                    >
                      <option value="모집중">모집중</option>
                      <option value="모집종료">모집종료</option>
                    </select>
                  )}
                </div>

                {currentTab === 'recruitment' && (
                  <div className="write-input-group date-range-group" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <label style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: '600' }}>모집 기간:</label>
                    <input
                      type="date"
                      value={editStartDate}
                      onChange={(e) => setEditStartDate(e.target.value)}
                      className="board-input date-input"
                      required
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>~</span>
                    <input
                      type="date"
                      value={editEndDate}
                      onChange={(e) => setEditEndDate(e.target.value)}
                      className="board-input date-input"
                      required
                    />
                  </div>
                )}

                <div className="write-input-group">
                  <textarea
                    placeholder="내용을 입력하세요."
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="board-textarea"
                    rows="12"
                    required
                  />
                </div>

                <div className="write-form-buttons">
                  <button type="button" className="board-cancel-btn" onClick={handleCancelClick}>
                    취소
                  </button>
                  <button type="submit" className="board-edit-submit-btn">
                    수정 완료
                  </button>
                </div>
              </form>
            </div>
          ) : (
            // 상세 뷰 UI
            <div className={`board-write-container board-detail-container ${currentTab === 'study' ? 'study-detail-container' : ''}`}>
              <div className="board-detail-body" style={{ marginTop: '0' }}>
                <div className="detail-title-row">
                  <h1 className="detail-title">{selectedPost?.title}</h1>
                  {(currentTab === 'recruitment' || currentTab === 'study') && selectedPost && (
                    <span className={`status-tag ${selectedPost.status === '모집중' ? 'status-open' : 'status-closed'}`}>
                      {selectedPost.status}
                    </span>
                  )}
                </div>

                <div className="detail-meta-row">
                  {currentTab !== 'study' && (
                    <>
                      <span className="meta-author">{selectedPost?.author}</span>
                      <span className="meta-divider">|</span>
                    </>
                  )}
                  {currentTab === 'recruitment' && selectedPost?.startDate && selectedPost?.endDate ? (
                    <span className="meta-date">{selectedPost.startDate} ~ {selectedPost.endDate}</span>
                  ) : (
                    <span className="meta-date">{selectedPost?.date}</span>
                  )}
                </div>

                <div className="detail-content-box">
                  <div className="detail-content">
                    {selectedPost?.content}
                  </div>
                </div>

                {currentTab === 'study' && selectedPost && (
                  <div className="study-apply-container">
                    <button
                      type="button"
                      className={`study-apply-btn ${appliedStudies.includes(selectedPost.id) ? 'applied' : ''}`}
                      onClick={() => handleApplyToggle(selectedPost.id)}
                    >
                      {appliedStudies.includes(selectedPost.id) ? '취소하기' : '신청하기'}
                    </button>
                  </div>
                )}

                <div className="detail-buttons">
                  <button type="button" className="board-cancel-btn" onClick={handleCancelClick}>
                    목록
                  </button>
                  {isAuthor && currentTab !== 'study' && (
                    <div className="detail-author-actions">
                      <button type="button" className="board-edit-btn" onClick={handleEditClick}>
                        수정
                      </button>
                      <button type="button" className="board-delete-btn" onClick={handleDeleteClick}>
                        삭제
                      </button>
                    </div>
                  )}
                </div>

                {currentTab !== 'study' && (
                  <div className="detail-comments-section">
                    <div className="comments-header">댓글 {comments.length}개</div>

                    <form className="comment-write-box" onSubmit={handleCommentSubmit}>
                      <textarea
                        className="comment-textarea"
                        placeholder={isLoggedIn ? "댓글을 남겨주세요." : "로그인 후 댓글을 작성할 수 있습니다."}
                        rows="2"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        onClick={() => {
                          if (!isLoggedIn) {
                            alert('로그인이 필요한 서비스입니다.');
                            if (setCurrentPage) {
                              setCurrentPage('login');
                            }
                          }
                        }}
                        required
                      />
                      <button type="submit" className="comment-submit-btn">등록</button>
                    </form>

                    <div className="comments-list">
                      {comments.length === 0 ? (
                        <div className="comments-empty-text">등록된 댓글이 없습니다.</div>
                      ) : (
                        comments.map((comment) => {
                          const isCommentOwner = isLoggedIn && user && user.studentId === comment.studentId;
                          const isEditing = editingCommentId === comment.id;
                          return (
                            <div key={comment.id} className="comment-item">
                              <div className="comment-meta-row">
                                <span className="comment-author">{comment.author}</span>
                                <span className="comment-date">{comment.date}</span>
                                {isCommentOwner && !isEditing && (
                                  <>
                                    <button
                                      type="button"
                                      className="comment-delete-btn"
                                      onClick={() => handleCommentDelete(comment.id)}
                                    >
                                      삭제
                                    </button>
                                    <button
                                      type="button"
                                      className="comment-edit-btn"
                                      onClick={() => handleCommentEditStart(comment)}
                                    >
                                      수정
                                    </button>
                                  </>
                                )}
                              </div>
                              {isEditing ? (
                                <form
                                  className="comment-inline-edit-form"
                                  onSubmit={(e) => handleCommentEditSubmit(e, comment.id)}
                                >
                                  <textarea
                                    className="comment-inline-textarea"
                                    value={editingCommentText}
                                    onChange={(e) => setEditingCommentText(e.target.value)}
                                    rows="2"
                                    required
                                  />
                                  <div className="comment-inline-buttons">
                                    <button
                                      type="button"
                                      className="comment-inline-cancel-btn"
                                      onClick={handleCommentEditCancel}
                                    >
                                      취소
                                    </button>
                                    <button type="submit" className="comment-inline-submit-btn">
                                      수정 완료
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <div className="comment-content">{comment.content}</div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
