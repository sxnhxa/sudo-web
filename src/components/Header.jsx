import { useState, useEffect } from 'react';

const menuItems = [
  { id: 'main', label: 'Main' },
  { id: 'introduction', label: 'Introduction' },
  { id: 'activities', label: 'Activities' },
  { id: 'study', label: 'Study' }
];

export default function Header({ activeSection }) {
  const [isScrolled, setIsScrolled] = useState(false);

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
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <a href="#main" className="logo-container" onClick={(e) => handleNavClick(e, 'main')}>
        <span className="logo">SUDO</span>
        <span className="logo-dot"></span>
      </a>
      
      <nav>
        <ul className="nav-menu">
          {menuItems.map((item) => (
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
          <li className="nav-item">
            <a
              href="#login"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                // TODO: 로그인 페이지 전환 액션 연동 예정
              }}
            >
              Login
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
