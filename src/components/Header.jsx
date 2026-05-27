import { useState, useEffect } from 'react';

const menuItems = [
  { id: 'main', label: 'Main' },
  { id: 'introduction', label: 'Introduction' },
  { id: 'activities', label: 'Activities' },
  { id: 'study', label: 'Study' }
];

export default function Header({ activeSection, setCurrentPage, isLoggedIn, handleLogout, user }) {
  const [isScrolled, setIsScrolled] = useState(false);

  const dynamicMenuItems = [...menuItems];
  if (isLoggedIn && user && user.studentId === 'admin') {
    dynamicMenuItems.unshift({ id: 'admin', label: 'Admin' });
  }

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    if (id === 'admin') {
      if (setCurrentPage) {
        setCurrentPage('admin');
      }
      return;
    }

    if (setCurrentPage) {
      setCurrentPage('main');
    }
    
    // React가 메인 화면을 다시 그릴 시간을 미세하게(50ms) 제공한 뒤 스크롤을 실행합니다.
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        // Offset height can be adjusted if needed, since header is 80px
        const headerOffset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 50);
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <a href="#main" className="logo-container" onClick={(e) => handleNavClick(e, 'main')}>
        <span className="logo">SUDO</span>
        <span className="logo-dot"></span>
      </a>
      
      <nav>
        <ul className="nav-menu">
          {dynamicMenuItems.map((item) => (
            <li key={item.id} className="nav-item">
              <a
                href={`#${item.id}`}
                className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
          {isLoggedIn ? (
            <li className="nav-item">
              <a
                href="#logout"
                className="nav-link"
                onClick={handleLogout}
              >
                Logout
              </a>
            </li>
          ) : (
            <li className="nav-item">
              <a
                href="#login"
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  if (setCurrentPage) {
                    setCurrentPage('login');
                  }
                }}
              >
                Login
              </a>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
