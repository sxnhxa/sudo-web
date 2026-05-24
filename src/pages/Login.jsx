import { useState } from 'react';

export default function Login({ setCurrentPage, setUser, setIsLoggedIn }) {
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    try {
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = existingUsers.find(
        (user) => user.studentId === id && user.password === pw
      );

      if (foundUser) {
        localStorage.setItem('currentUser', JSON.stringify(foundUser));
        setUser(foundUser);
        setIsLoggedIn(true);
        alert(`${foundUser.name}님, 환영합니다!`);
        setCurrentPage('main');
      } else {
        setErrorMessage('학번(ID) 또는 비밀번호가 일치하지 않습니다.');
      }
    } catch (err) {
      console.error('Login failed:', err);
      setErrorMessage('로그인 처리 중 오류가 발생했습니다.');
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
