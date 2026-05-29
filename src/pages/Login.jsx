import { useState } from 'react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export default function Login({ setCurrentPage, setUser, setIsLoggedIn }) {
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    try {
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentId: id,
          password: pw
        })
      });

      const data = await response.json();

      if (response.ok) {
        // 백엔드에서 받은 JWT 토큰과 유저 세션 정보를 저장
        localStorage.setItem('token', data.token);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        
        setUser(data.user);
        setIsLoggedIn(true);
        alert(`${data.user.name}님, 환영합니다!`);
        setCurrentPage('main');
      } else {
        setErrorMessage(data.message || '학번(ID) 또는 비밀번호가 일치하지 않습니다.');
      }
    } catch (err) {
      console.error('Login failed:', err);
      setErrorMessage('서버와의 통신 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="login-section">
      <div className="login-container">
        <h2 className="login-title">LOGIN</h2>
        {errorMessage && <div className="error-message">{errorMessage}</div>}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <input
              type="text"
              placeholder="학번 (ID)"
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="login-input"
              required
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="PW"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="login-input"
              required
            />
          </div>
          <button type="submit" className="login-submit-btn">
            로그인
          </button>
        </form>
        <div className="login-footer">
          <button
            onClick={() => setCurrentPage('signup')}
            className="login-link-btn"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
