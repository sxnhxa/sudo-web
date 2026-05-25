import { useState } from 'react';
import { FaEdit } from 'react-icons/fa';

export default function Board({ currentTab = 'qna', setCurrentPage, user, isLoggedIn }) {
  const [viewMode, setViewMode] = useState('list'); // 'list', 'write', 'detail', or 'edit'
  const [writeTitle, setWriteTitle] = useState('');
  const [writeContent, setWriteContent] = useState('');
  const [recruitStatus, setRecruitStatus] = useState('모집중'); // '모집중' or '모집종료'
  const [selectedPost, setSelectedPost] = useState(null);
  const [posts, setPosts] = useState(() => {
    const key = currentTab === 'qna' ? 'sudo_qna_posts' : 'sudo_recruit_posts';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse posts from localStorage', e);
      }
    }
    return [];
  });

  // 수정용 임시 상태
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editStatus, setEditStatus] = useState('모집중');

  // 댓글 상태
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  // 작성자 권한 여부
  const isAuthor = !!(isLoggedIn && user && selectedPost && user.studentId === selectedPost.studentId);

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
    setSelectedPost(null);
    setEditTitle('');
    setEditContent('');
    setEditStatus('모집중');
    setEditingCommentId(null);
    setEditingCommentText('');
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
    setSelectedPost(null);
    setEditTitle('');
    setEditContent('');
    setEditStatus('모집중');
    setComments([]);
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handlePostClick = (post) => {
    setSelectedPost(post);
    setViewMode('detail');
    setEditingCommentId(null);
    setEditingCommentText('');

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

    if (currentTab === 'recruitment') {
      updatedPost.status = editStatus;
    }

    const updatedPosts = posts.map((post) =>
      post.id === selectedPost.id ? updatedPost : post
    );

    const key = currentTab === 'qna' ? 'sudo_qna_posts' : 'sudo_recruit_posts';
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
    const key = currentTab === 'qna' ? 'sudo_qna_posts' : 'sudo_recruit_posts';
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

    if (currentTab === 'recruitment') {
      newPost.status = recruitStatus; // '모집중' or '모집종료'
    }

    const updatedPosts = [newPost, ...posts];
    const key = currentTab === 'qna' ? 'sudo_qna_posts' : 'sudo_recruit_posts';
    localStorage.setItem(key, JSON.stringify(updatedPosts));
    setPosts(updatedPosts);

    setViewMode('list');
    setWriteTitle('');
    setWriteContent('');
    setRecruitStatus('모집중');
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
          </nav>
        </aside>

        {/* 우측 메인 콘텐츠 카드 */}
        <main className="board-content-card">
          {viewMode === 'list' ? (
            <>
              <div className="board-header">
                <h2 className="board-title">
                  {currentTab === 'qna' ? 'Q&A 질문 게시판' : '공모전 / 해커톤 모집'}
                </h2>
                <button className="board-write-btn" onClick={handleWriteClick}>
                  <FaEdit className="write-icon" /> 글쓰기
                </button>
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
                  // 모집 리스트 렌더링
                  <div className="recruitment-list">
                    {posts.length === 0 ? (
                      <div className="board-empty">진행 중인 모집이 없습니다.</div>
                    ) : (
                      posts.map((item) => (
                        <div
                          key={item.id}
                          className="board-item-card recruit-card"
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
                )}
              </div>
            </>
          ) : viewMode === 'write' ? (
            // 글쓰기 폼 UI
            <div className="board-write-container">
              <div className="board-header">
                <h2 className="board-title">
                  {currentTab === 'qna' ? 'Q&A 질문 작성' : '공모전 / 해커톤 모집 작성'}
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
                  {currentTab === 'recruitment' && (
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
                  {currentTab === 'qna' ? 'Q&A 질문 수정' : '공모전 / 해커톤 모집 수정'}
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
                  {currentTab === 'recruitment' && (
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
            <div className="board-write-container board-detail-container">
              <div className="board-detail-body" style={{ marginTop: '0' }}>
                <div className="detail-title-row">
                  <h1 className="detail-title">{selectedPost?.title}</h1>
                  {currentTab === 'recruitment' && selectedPost && (
                    <span className={`status-tag ${selectedPost.status === '모집중' ? 'status-open' : 'status-closed'}`}>
                      {selectedPost.status}
                    </span>
                  )}
                </div>

                <div className="detail-meta-row">
                  <span className="meta-author">{selectedPost?.author}</span>
                  <span className="meta-divider">|</span>
                  <span className="meta-date">{selectedPost?.date}</span>
                </div>

                <div className="detail-content-box">
                  <div className="detail-content">
                    {selectedPost?.content}
                  </div>
                </div>

                <div className="detail-buttons">
                  <button type="button" className="board-cancel-btn" onClick={handleCancelClick}>
                    목록
                  </button>
                  {isAuthor && (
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
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
