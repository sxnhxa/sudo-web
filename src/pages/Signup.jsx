import { useState } from 'react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export default function Signup({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    track1: '',
    track2: '',
    studentId: ''
  });
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // 유효성 검사 1: 비밀번호 일치 확인
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('비밀번호가 일치하지 않습니다.');
      return;
    }

    // 유효성 검사 2: 학번 숫자 확인 (간단 예시)
    if (!/^\d+$/.test(formData.studentId)) {
      setErrorMessage('학번은 숫자만 입력할 수 있습니다.');
      return;
    }

    // 유효성 검사 3: 전화번호 형식 확인 (숫자, 하이픈 등)
    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 9) {
      setErrorMessage('올바른 전화번호를 입력해주세요.');
      return;
    }

    try {
      const response = await fetch(`${baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentId: formData.studentId,
          name: formData.name,
          password: formData.password,
          email: formData.email,
          phone: formData.phone,
          track1: formData.track1,
          track2: formData.track2
        })
      });

      const data = await response.json();

      if (response.ok) {
        // 성공 시 가입 완료 화면으로 전환
        setCurrentPage('signup-success');
      } else {
        setErrorMessage(data.message || '이미 가입된 학번(ID)입니다.');
      }
    } catch (err) {
      console.error('Registration failed:', err);
      setErrorMessage('서버와의 통신 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="login-section">
      <div className="login-container signup-container">
        <h2 className="login-title">SIGN UP</h2>

        {errorMessage && <div className="error-message">{errorMessage}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          {/* 이름 & 학번 한 줄 배치 */}
          <div className="input-row">
            <div className="input-group flex-1">
              <input
                type="text"
                name="name"
                placeholder="이름"
                value={formData.name}
                onChange={handleChange}
                className="login-input"
                required
              />
            </div>
            <div className="input-group flex-1">
              <input
                type="text"
                name="studentId"
                placeholder="학번 (ID)"
                value={formData.studentId}
                onChange={handleChange}
                className="login-input"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <input
              type="email"
              name="email"
              placeholder="이메일"
              value={formData.email}
              onChange={handleChange}
              className="login-input"
              required
            />
          </div>

          <div className="input-group">
            <input
              type="tel"
              name="phone"
              placeholder="전화번호"
              value={formData.phone}
              onChange={handleChange}
              className="login-input"
              required
            />
          </div>

          <div className="input-group">
            <input
              type="password"
              name="password"
              placeholder="비밀번호"
              value={formData.password}
              onChange={handleChange}
              className="login-input"
              required
            />
          </div>

          <div className="input-group">
            <input
              type="password"
              name="confirmPassword"
              placeholder="비밀번호 확인"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="login-input"
              required
            />
          </div>

          {/* 1트랙 & 2트랙 한 줄 배치 */}
          <div className="input-row">
            <div className="input-group flex-1">
              <input
                type="text"
                name="track1"
                placeholder="1트랙"
                value={formData.track1}
                onChange={handleChange}
                className="login-input"
                required
              />
            </div>
            <div className="input-group flex-1">
              <input
                type="text"
                name="track2"
                placeholder="2트랙"
                value={formData.track2}
                onChange={handleChange}
                className="login-input"
              />
            </div>
          </div>
          <p className="input-helper-text">※ AI응용학과는 1, 2트랙을 동일하게 입력해 주세요.</p>

          <button type="submit" className="login-submit-btn">
            회원가입
          </button>
        </form>
      </div>
    </div>
  );
}
