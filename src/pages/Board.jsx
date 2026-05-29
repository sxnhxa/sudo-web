import { useState, useEffect } from 'react';
import { FaEdit } from 'react-icons/fa';

export default function Board({ currentTab = 'qna', setCurrentPage, user, isLoggedIn, initialPostTitle, clearInitialPostTitle, initialPostAction }) {
  const [viewMode, setViewMode] = useState(() => {
    if (initialPostAction === 'write') return 'write';
    return 'list';
  });
  const [writeTitle, setWriteTitle] = useState('');
  const [writeContent, setWriteContent] = useState('');
  const [recruitStatus, setRecruitStatus] = useState('모집중'); // '모집중' or '모집종료'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [posts, setPosts] = useState([]);

  // 수정용 임시 상태
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editStatus, setEditStatus] = useState('모집중');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');

  // 댓글 상태
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  // 신청한 스터디 ID 리스트
  const [appliedStudies, setAppliedStudies] = useState([]);

  // 작성자 권한 여부
  const isAuthor = !!(isLoggedIn && user && selectedPost && user.studentId === selectedPost.studentId);

  // 게시글 로드 함수
  const fetchPosts = async () => {
    try {
      const res = await fetch(`http://localhost:8080/api/posts?category=${currentTab}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data);

        // initialPostTitle 처리
        if (initialPostTitle) {
          const found = data.find(post => post.title === initialPostTitle);
          if (found) {
            setSelectedPost(found);
            if (initialPostAction === 'edit') {
              setViewMode('edit');
              setEditTitle(found.title);
              setEditContent(found.content);
              setEditStatus(found.status || '모집중');
              setEditStartDate(found.startDate || '');
              setEditEndDate(found.endDate || '');
            } else {
              setViewMode('detail');
            }
          }
        }
      }
    } catch (e) {
      console.error('Failed to fetch posts:', e);
    }
  };

  // 탭 변경 시 게시글 목록 로딩
  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab]);

  // 상세 보기 시 댓글 조회
  useEffect(() => {
    if (selectedPost && selectedPost.id) {
      const fetchComments = async () => {
        try {
          const res = await fetch(`http://localhost:8080/api/comments?postId=${selectedPost.id}`);
          if (res.ok) {
            const data = await res.json();
            setComments(data);
          }
        } catch (e) {
          console.error('Failed to fetch comments:', e);
        }
      };
      fetchComments();
    } else {
      setComments([]);
    }
  }, [selectedPost]);

  // 로그인 상태 변화 혹은 마운트 시 신청한 스터디 목록 조회
  useEffect(() => {
    if (isLoggedIn) {
      const fetchAppliedStudies = async () => {
        try {
          const res = await fetch('http://localhost:8080/api/studies/me/applied', {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setAppliedStudies(data);
          }
        } catch (e) {
          console.error('Failed to fetch applied studies:', e);
        }
      };
      fetchAppliedStudies();
    } else {
      setAppliedStudies([]);
    }
  }, [isLoggedIn]);

  const handleApplyToggle = async (postId) => {
    if (!isLoggedIn) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }

    const isCurrentlyApplied = appliedStudies.includes(postId);
    const confirmMsg = isCurrentlyApplied ? '신청을 취소하시겠습니까?' : '신청하시겠습니까?';

    if (window.confirm(confirmMsg)) {
      try {
        const response = await fetch(`http://localhost:8080/api/studies/${postId}/apply`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.applied) {
            setAppliedStudies(prev => [...prev, postId]);
            alert('신청되었습니다.');
          } else {
            setAppliedStudies(prev => prev.filter(id => id !== postId));
            alert('신청이 취소되었습니다.');
          }
        } else {
          const errorData = await response.json();
          alert(errorData.message || '신청 처리에 실패했습니다.');
        }
      } catch (e) {
        console.error(e);
        alert('서버와 통신 중 오류가 발생했습니다.');
      }
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn || !user) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }
    if (!commentText.trim()) return;

    try {
      const response = await fetch('http://localhost:8080/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          postId: selectedPost.id,
          content: commentText
        })
      });
      if (response.ok) {
        setCommentText('');
        // 댓글 새로고침
        const res = await fetch(`http://localhost:8080/api/comments?postId=${selectedPost.id}`);
        if (res.ok) {
          const data = await res.json();
          setComments(data);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.message || '댓글 등록에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (!window.confirm('댓글을 삭제하시겠습니까?')) return;

    try {
      const response = await fetch(`http://localhost:8080/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        // 댓글 새로고침
        const res = await fetch(`http://localhost:8080/api/comments?postId=${selectedPost.id}`);
        if (res.ok) {
          const data = await res.json();
          setComments(data);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.message || '댓글 삭제에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const handleCommentEditStart = (comment) => {
    setEditingCommentId(comment.id);
    setEditingCommentText(comment.content);
  };

  const handleCommentEditCancel = () => {
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleCommentEditSubmit = async (e, commentId) => {
    e.preventDefault();
    if (!editingCommentText.trim()) return;

    try {
      const response = await fetch(`http://localhost:8080/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          content: editingCommentText
        })
      });
      if (response.ok) {
        setEditingCommentId(null);
        setEditingCommentText('');
        // 댓글 새로고침
        const res = await fetch(`http://localhost:8080/api/comments?postId=${selectedPost.id}`);
        if (res.ok) {
          const data = await res.json();
          setComments(data);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.message || '댓글 수정에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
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

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPost) return;

    const bodyData = {
      title: editTitle,
      content: editContent
    };

    if (currentTab === 'recruitment' || currentTab === 'study') {
      bodyData.status = editStatus;
    }

    if (currentTab === 'recruitment') {
      bodyData.startDate = editStartDate;
      bodyData.endDate = editEndDate;
    }

    try {
      const response = await fetch(`http://localhost:8080/api/posts/${selectedPost.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(bodyData)
      });
      if (response.ok) {
        alert('게시글이 수정되었습니다.');
        const updatedPost = {
          ...selectedPost,
          title: editTitle,
          content: editContent,
          status: (currentTab === 'recruitment' || currentTab === 'study') ? editStatus : undefined,
          startDate: currentTab === 'recruitment' ? editStartDate : undefined,
          endDate: currentTab === 'recruitment' ? editEndDate : undefined
        };
        setSelectedPost(updatedPost);
        fetchPosts();
        setViewMode('detail');
      } else {
        const errorData = await response.json();
        alert(errorData.message || '게시글 수정에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteClick = async () => {
    if (!selectedPost) return;
    if (!window.confirm('정말 삭제하시겠습니까?')) return;

    try {
      const response = await fetch(`http://localhost:8080/api/posts/${selectedPost.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        alert('게시글이 삭제되었습니다.');
        fetchPosts();
        setSelectedPost(null);
        setViewMode('list');
      } else {
        const errorData = await response.json();
        alert(errorData.message || '게시글 삭제에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn || !user) {
      alert('로그인이 필요한 서비스입니다.');
      if (setCurrentPage) {
        setCurrentPage('login');
      }
      return;
    }

    const bodyData = {
      category: currentTab,
      title: writeTitle,
      content: writeContent
    };

    if (currentTab === 'recruitment' || currentTab === 'study') {
      bodyData.status = recruitStatus;
    }

    if (currentTab === 'recruitment') {
      bodyData.startDate = startDate;
      bodyData.endDate = endDate;
    }

    try {
      const response = await fetch('http://localhost:8080/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(bodyData)
      });
      if (response.ok) {
        alert('게시글이 성공적으로 등록되었습니다.');
        fetchPosts();
        setViewMode('list');
        setWriteTitle('');
        setWriteContent('');
        setRecruitStatus('모집중');
        setStartDate('');
        setEndDate('');
      } else {
        const errorData = await response.json();
        alert(errorData.message || '게시글 등록에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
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
