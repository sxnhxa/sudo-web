import { useState } from 'react';

export default function Admin({ onEditStudy, onCreateStudy }) {
  const [currentTab, setCurrentTab] = useState('members'); // 'members' or 'studies'
  const [selectedStudyId, setSelectedStudyId] = useState(null);

  // 회원 데이터 상태
  const [users, setUsers] = useState(() => {
    return JSON.parse(localStorage.getItem('users') || '[]');
  });

  // 스터디 데이터 상태
  const [studyPosts, setStudyPosts] = useState(() => {
    return JSON.parse(localStorage.getItem('sudo_study_posts') || '[]');
  });

  const handleDeleteUser = (studentId) => {
    if (studentId === 'admin') {
      alert('관리자 본인 계정은 삭제할 수 없습니다.');
      return;
    }
    if (!window.confirm(`학번 ${studentId} 회원을 강제 탈퇴 처리하시겠습니까?`)) {
      return;
    }

    const updatedUsers = users.filter((u) => u.studentId !== studentId);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    alert('탈퇴 처리가 완료되었습니다.');
  };

  const handleDeleteStudy = (postId, title) => {
    if (!window.confirm(`"${title}" 스터디 게시글을 삭제하시겠습니까?`)) {
      return;
    }

    const updatedPosts = studyPosts.filter((post) => post.id !== postId);
    localStorage.setItem('sudo_study_posts', JSON.stringify(updatedPosts));
    setStudyPosts(updatedPosts);
    alert('스터디 글이 삭제되었습니다.');
  };

  const handleTabChange = (tab) => {
    setCurrentTab(tab);
    setSelectedStudyId(null);
    // 탭 전환 시 최신 데이터 동기화
    if (tab === 'members') {
      setUsers(JSON.parse(localStorage.getItem('users') || '[]'));
    } else {
      setStudyPosts(JSON.parse(localStorage.getItem('sudo_study_posts') || '[]'));
    }
  };

  return (
    <div className="board-section">
      <div className="board-layout">
        
        {/* 좌측 사이드바 탭 메뉴 */}
        <aside className="board-sidebar">
          <div className="sidebar-title">ADMIN</div>
          <nav className="sidebar-nav">
            <button
              onClick={() => handleTabChange('members')}
              className={`sidebar-tab-btn ${currentTab === 'members' ? 'active' : ''}`}
            >
              회원 관리
              {currentTab === 'members' && <span className="tab-arrow"> &gt;</span>}
            </button>
            <button
              onClick={() => handleTabChange('studies')}
              className={`sidebar-tab-btn ${currentTab === 'studies' ? 'active' : ''}`}
            >
              스터디 관리
              {currentTab === 'studies' && <span className="tab-arrow"> &gt;</span>}
            </button>
          </nav>
        </aside>

        {/* 우측 메인 콘텐츠 카드 */}
        <main className="board-content-card">
          {currentTab === 'members' ? (
            // 회원 관리 대시보드
            <div className="admin-dashboard">
              <div className="board-header">
                <h2 className="board-title">회원 관리 대시보드</h2>
                <span className="admin-page-badge">Total: {users.filter((u) => u.studentId !== 'admin').length} Users</span>
              </div>

              <div className="admin-page-table-wrapper" style={{ marginTop: '1.5rem' }}>
                <table className="admin-page-table">
                  <thead>
                    <tr>
                      <th>이름</th>
                      <th>학번 (ID)</th>
                      <th>이메일</th>
                      <th>전화번호</th>
                      <th>1트랙 / 2트랙</th>
                      <th>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users
                      .filter((u) => u.studentId !== 'admin')
                      .map((u) => (
                        <tr key={u.studentId}>
                          <td className="user-name-cell">{u.name}</td>
                          <td>{u.studentId}</td>
                          <td>{u.email}</td>
                          <td>{u.phone}</td>
                          <td>{u.track1} / {u.track2 || '-'}</td>
                          <td>
                            <button
                              type="button"
                              className="admin-kick-btn"
                              onClick={() => handleDeleteUser(u.studentId)}
                            >
                              강제 탈퇴
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            // 스터디 관리 대시보드
            <div className="admin-dashboard">
              <div className="board-header">
                <h2 className="board-title">스터디 관리 대시보드</h2>
                <span className="admin-page-badge">Total: {studyPosts.length} Posts</span>
              </div>

              <div className="admin-page-table-wrapper" style={{ marginTop: '1.5rem' }}>
                <table className="admin-page-table">
                  <thead>
                    <tr>
                      <th>제목</th>
                      <th>작성일</th>
                      <th>모집상태</th>
                      <th>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studyPosts.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                          등록된 스터디 모집글이 없습니다.
                        </td>
                      </tr>
                    ) : (
                      studyPosts.map((post) => {
                        const apps = JSON.parse(localStorage.getItem('sudo_study_applications') || '{}');
                        const applicantCount = (apps[post.id] || []).length;
                        return (
                          <tr key={post.id}>
                            <td 
                              style={{ fontWeight: '600', color: 'var(--text-primary)', cursor: 'pointer' }}
                              onClick={() => setSelectedStudyId(post.id === selectedStudyId ? null : post.id)}
                              className="study-title-cell"
                            >
                              {post.title}
                            </td>
                            <td>{post.date}</td>
                            <td>
                              <span className={`status-tag ${post.status === '모집중' ? 'status-open' : 'status-closed'}`}>
                                {post.status}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  className="admin-kick-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteStudy(post.id, post.title);
                                  }}
                                >
                                  삭제
                                </button>
                                <button
                                  type="button"
                                  className="admin-edit-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditStudy && onEditStudy(post.title);
                                  }}
                                >
                                  수정
                                </button>
                                <span style={{ color: '#ffffff', fontWeight: 'bold', marginLeft: '0.8rem', fontSize: '0.95rem' }}>
                                  {applicantCount}
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* 신청자 목록 단락 */}
              {selectedStudyId && (() => {
                const selectedStudy = studyPosts.find(p => p.id === selectedStudyId);
                if (!selectedStudy) return null;
                const apps = JSON.parse(localStorage.getItem('sudo_study_applications') || '{}');
                const applicantIds = apps[selectedStudyId] || [];
                const applicants = users.filter(u => applicantIds.includes(u.studentId));

                return (
                  <div className="admin-applicants-section" style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <h3 className="board-title" style={{ fontSize: '1.4rem' }}>
                        [{selectedStudy.title}] 신청자 목록
                      </h3>
                      <button
                        type="button"
                        className="admin-kick-btn"
                        style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-secondary)' }}
                        onClick={() => setSelectedStudyId(null)}
                      >
                        닫기
                      </button>
                    </div>

                    <div className="admin-page-table-wrapper">
                      <table className="admin-page-table">
                        <thead>
                          <tr>
                            <th>이름</th>
                            <th>학번</th>
                            <th>이메일</th>
                            <th>전화번호</th>
                            <th>1트랙 / 2트랙</th>
                          </tr>
                        </thead>
                        <tbody>
                          {applicants.length === 0 ? (
                            <tr>
                              <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                신청한 인원이 없습니다.
                              </td>
                            </tr>
                          ) : (
                            applicants.map((app) => (
                              <tr key={app.studentId}>
                                <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{app.name}</td>
                                <td>{app.studentId}</td>
                                <td>{app.email}</td>
                                <td>{app.phone}</td>
                                <td>{app.track1} / {app.track2 || '-'}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              <div className="admin-page-footer" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="admin-write-btn"
                  onClick={() => onCreateStudy && onCreateStudy()}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.5rem' }}
                >
                  글쓰기
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
