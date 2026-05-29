import { useState, useEffect, useRef } from 'react';
import { MdArrowBackIos, MdArrowForwardIos } from "react-icons/md";
import Header from './components/Header';
import QuickMenu from './components/QuickMenu';
import Login from './pages/Login';
import Signup from './pages/Signup';
import SignupSuccess from './pages/SignupSuccess';
import Board from './pages/Board';
import Admin from './pages/Admin';
import './App.css';

export default function App() {
  const [activeSection, setActiveSection] = useState('main');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState('main');
  const [initialPostTitle, setInitialPostTitle] = useState(null);
  const [initialPostAction, setInitialPostAction] = useState(null);
  const [studyList, setStudyList] = useState(() => {
    const saved = localStorage.getItem('sudo_study_posts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map(post => ({
          id: String(post.id),
          title: post.title,
          desc: post.content
        }));
      } catch (e) {
        console.error('Failed to parse study posts', e);
      }
    }
    const defaultStudies = [
      {
        id: '1',
        title: 'Devops_git',
        desc: 'Git의 고급 사용법과 브랜치 전략(Git Flow)을 시작으로, Docker 컨테이너라이제이션 및 GitHub Actions를 이용한 CI/CD 자동화 파이프라인을 구축해 봅니다. 실무 환경에 가까운 인프라 설계와 무중단 배포를 실습하며 개발과 운영을 통합하는 능력을 기릅니다.'
      },
      {
        id: '2',
        title: 'Physical_AI',
        desc: '가상 세계를 넘어 실제 물리 공간과 연동되는 인공지능 기술을 연구합니다. 센서 기반의 모션 데이터 분석, 엣지 디바이스(Edge Device) 상에서의 가벼운 컴퓨터 비전 모델 구동 및 로봇 공학 제어의 기초 원리를 탐구하고 프로젝트를 만들어 봅니다.'
      },
      {
        id: '3',
        title: 'RAG_agent',
        desc: '단순 질의응답을 넘어 최신 외부 정보를 효율적으로 탐색하고 답변을 구성하는 검색 증강 생성(RAG) 시스템을 구축합니다. 벡터 데이터베이스(Vector DB) 연동, 프롬프트 엔지니어링, 그리고 자율적으로 도구들을 호출하고 의사결정을 내리는 지능형 AI 에이전트를 실습합니다.'
      },
      {
        id: '4',
        title: 'CS_기초',
        desc: '컴퓨터 사이언스의 가장 견고한 뼈대가 되는 핵심 이론을 학습합니다. 필수적인 자료구조와 대표적인 알고리즘(정렬, 탐색, 그래프) 분석은 물론, 운영체제(OS)의 가상 메모리 및 멀티스레드 동작 원리, 데이터베이스 트랜잭션, 그리고 컴퓨터 네트워크 프로토콜 기초를 꼼꼼히 정리합니다.'
      }
    ];
    return defaultStudies;
  });

  const [activeStudy, setActiveStudy] = useState(() => {
    const saved = localStorage.getItem('sudo_study_posts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) return String(parsed[0].id);
      } catch {
        // ignore
      }
    }
    return '1';
  });

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Session restore failed:', e);
        localStorage.removeItem('currentUser');
      }
    }
    return null;
  });
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('currentUser') !== null;
  });
  const sectionsRef = useRef([]);

  useEffect(() => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const hasAdmin = users.some((u) => u.studentId === 'admin');
      if (!hasAdmin) {
        users.push({
          name: '관리자',
          studentId: 'admin',
          password: 'admin',
          email: 'admin@sudo.com',
          phone: '01000000000',
          track1: 'AI응용학과',
          track2: 'AI응용학과',
          role: 'admin'
        });
        localStorage.setItem('users', JSON.stringify(users));
      }
    } catch (error) {
      console.error('Failed to initialize admin account:', error);
    }
  }, []);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    if (page === 'main') {
      const saved = localStorage.getItem('sudo_study_posts');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const mapped = parsed.map(post => ({
            id: String(post.id),
            title: post.title,
            desc: post.content
          }));
          setStudyList(mapped);

          if (mapped.length > 0) {
            const exists = mapped.some(s => String(s.id) === String(activeStudy));
            if (!exists) {
              setActiveStudy(String(mapped[0].id));
            }
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  const handleLogout = (e) => {
    if (e) e.preventDefault();
    localStorage.removeItem('currentUser');
    setUser(null);
    setIsLoggedIn(false);
    handleNavigate('main');
    setInitialPostTitle(null);
    setInitialPostAction(null);
    alert('로그아웃 되었습니다.');
  };

  const handleStudyTitleClick = (title) => {
    setInitialPostTitle(title);
    handleNavigate('study');
  };

  const handleEditStudyFromAdmin = (title) => {
    setInitialPostTitle(title);
    setInitialPostAction('edit');
    handleNavigate('study');
  };

  const handleCreateStudyFromAdmin = () => {
    setInitialPostTitle(null);
    setInitialPostAction('write');
    handleNavigate('study');
  };

  const activityImages = [
    { id: 1, url: '/activityimages/SUDO1.jpg', label: '첫 번째 활동 사진' },
    { id: 2, url: '', label: '두 번째 활동 사진 (업로드 대기 중)' },
    { id: 3, url: '', label: '세 번째 활동 사진 (업로드 대기 중)' },
    { id: 4, url: '', label: '네 번째 활동 사진 (업로드 대기 중)' },
  ];

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? activityImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === activityImages.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (currentPage !== 'main') return;

    // Array of sections to observe
    const sectionIds = ['main', 'introduction', 'activities', 'study'];
    sectionsRef.current = sectionIds.map(id => document.getElementById(id));

    const observerOptions = {
      root: null, // Viewport
      rootMargin: '-80px 0px -40% 0px', // Adjust top margin due to header height (80px)
      threshold: 0.2 // Trigger when 20% of the section is visible
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
          // Add reveal class when section enters viewport
          entry.target.classList.add('in-view');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sectionsRef.current.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => {
      sectionsRef.current.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, [currentPage]);

  return (
    <>
      {/* Top Navigation Header */}
      <Header 
        activeSection={activeSection} 
        setCurrentPage={handleNavigate} 
        user={user}
        isLoggedIn={isLoggedIn}
        handleLogout={handleLogout}
      />

      {/* Floating Quick Navigation dots/icons */}
      <QuickMenu setCurrentPage={handleNavigate} />

      {currentPage === 'login' ? (
        <Login 
          setCurrentPage={handleNavigate} 
          setUser={setUser}
          setIsLoggedIn={setIsLoggedIn}
        />
      ) : currentPage === 'signup' ? (
        <Signup setCurrentPage={handleNavigate} />
      ) : currentPage === 'signup-success' ? (
        <SignupSuccess setCurrentPage={handleNavigate} />
      ) : currentPage === 'admin' ? (
        <Admin onEditStudy={handleEditStudyFromAdmin} onCreateStudy={handleCreateStudyFromAdmin} />
      ) : currentPage === 'qna' || currentPage === 'recruitment' || currentPage === 'study' ? (
        <Board 
          key={currentPage}
          currentTab={currentPage} 
          setCurrentPage={handleNavigate} 
          user={user}
          isLoggedIn={isLoggedIn}
          initialPostTitle={initialPostTitle}
          initialPostAction={initialPostAction}
          clearInitialPostTitle={() => {
            setInitialPostTitle(null);
            setInitialPostAction(null);
          }}
        />
      ) : (
        <main className="sections-container">
        {/* 1. Main Hero Section */}
        <section id="main" className="section in-view">
          <div className="section-content main-hero">
            <h1 className="hero-title">
              We are <span>SUDO</span>, <br />
              CS / AI study group.
            </h1>
            <p className="hero-description">
              여기에 동아리 소개 텍스트.
            </p>
          </div>
        </section>

        {/* 2. Introduction Section */}
        <section id="introduction" className="section">
          <div className="section-content">
            <div className="section-header">
              <span className="section-subtitle">Introduction</span>
              <h2 className="section-title">SUDO 소개</h2>
            </div>

            <div className="grid-cards">
              <div className="card accent-border-top">
                <div className="card-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="2" y1="12" x2="22" y2="12"></line>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                  </svg>
                </div>
                <h3 className="card-title">Hackathon_Crew</h3>
                <p className="card-desc">
                  SUDO의 핵심 메인 활동입니다. 모든 팀이 한 달 동안 동일한 주제로 프로젝트를 기획·개발합니다.
                  종료 후에는 전 팀이 모여 프로젝트 결과물을 공유하고, 서로의 인사이트와 피드백을 나눕니다.
                </p>
              </div>

              <div className="card accent-border-top">
                <div className="card-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
                <h3 className="card-title">Study</h3>
                <p className="card-desc">
                  개인별 관심 분야에 맞춰 유연하게 공부하는 자율 참여형 스터디입니다.
                  DevOps, 피지컬 AI, CS 기초 등 원하는 분야의 스터디를 직접 개설하거나 참여하여 소규모로 밀착 학습을 진행합니다.
                </p>
              </div>

              <div className="card accent-border-top">
                <div className="card-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                    <polyline points="2 17 12 22 22 17"></polyline>
                    <polyline points="2 12 12 17 22 12"></polyline>
                  </svg>
                </div>
                <h3 className="card-title">Networking</h3>
                <p className="card-desc">
                  마음 맞는 멤버들과 해커톤, 공모전에 도전할 수 있도록 정보 공유와 팀 빌딩을 지원하며,
                  기술 교류와 네트워킹을 통해 다 함께 성장하는 즐거움을 느낄 수 있습니다
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Activities Section */}
        <section id="activities" className="section">
          <div className="section-content">
            <div className="section-header">
              <span className="section-subtitle">What We Do</span>
              <h2 className="section-title">SUDO 활동</h2>
            </div>

            <div className="activity-gallery">
              <button
                className="gallery-btn prev-btn"
                onClick={handlePrevImage}
                aria-label="이전 이미지"
              >
                <MdArrowBackIos className="icon-back" />
              </button>

              <div className="gallery-box">
                {activityImages[currentImageIndex].url ? (
                  <img
                    src={activityImages[currentImageIndex].url}
                    alt={activityImages[currentImageIndex].label}
                    className="gallery-image"
                  />
                ) : (
                  <div className="gallery-content">
                    <div className="gallery-placeholder-text">
                      {activityImages[currentImageIndex].label}
                    </div>
                  </div>
                )}
                <span className="gallery-indicator">
                  {currentImageIndex + 1} / {activityImages.length}
                </span>
              </div>

              <button
                className="gallery-btn next-btn"
                onClick={handleNextImage}
                aria-label="다음 이미지"
              >
                <MdArrowForwardIos className="icon-forward" />
              </button>
            </div>

            <div className="gallery-action">
              <a
                href="https://open.kakao.com/o/sw34o7vi"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gallery-action"
              >
                SUDO 신청하기
              </a>
            </div>
          </div>
        </section>

        {/* 4. Study Section */}
        <section id="study" className="section">
          <div className="section-content">
            <div className="section-header">
              <span className="section-subtitle">Learning Together</span>
              <h2 className="section-title">STUDY LIST</h2>
            </div>

            <div className="study-tabs-container">
              {/* 탭 헤더 */}
              <div className="study-tabs">
                {studyList.map((study) => (
                  <button
                    key={study.id}
                    className={`study-tab-btn ${String(activeStudy) === String(study.id) ? 'active' : ''}`}
                    onClick={() => setActiveStudy(String(study.id))}
                  >
                    {study.title}
                  </button>
                ))}
              </div>

              {/* 구분선 */}
              <div className="study-divider"></div>

              {/* 탭 컨텐츠 */}
              <div className="study-content-box">
                {studyList.map((study) => (
                  <div
                    key={study.id}
                    className={`study-pane ${String(activeStudy) === String(study.id) ? 'active' : ''}`}
                  >
                    {String(activeStudy) === String(study.id) && (
                      <>
                        <h3 
                          className="study-pane-title"
                          onClick={() => handleStudyTitleClick(study.title)}
                        >
                          {study.title}
                        </h3>
                        <p className="study-pane-desc">{study.desc}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        </main>
      )}
    </>
  );
}
