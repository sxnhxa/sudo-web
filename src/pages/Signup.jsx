import { useState } from 'react';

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

  const handleSubmit = (e) => {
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

    // localStorage를 통한 모킹 가입 DB 로직
    try {
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');

      // 학번 중복 확인
      const isDuplicate = existingUsers.some(user => user.studentId === formData.studentId);
      if (isDuplicate) {
        setErrorMessage('이미 가입된 학번(ID)입니다.');
        return;
      }

      // 새 유저 추가
      const newUser = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        track1: formData.track1,
        track2: formData.track2,
        studentId: formData.studentId
      };

      existingUsers.push(newUser);
      localStorage.setItem('users', JSON.stringify(existingUsers));

      // 성공 시 가입 완료 화면으로 전환
      setCurrentPage('signup-success');
    } catch (err) {
      console.error('Registration failed:', err);
      setErrorMessage('회원가입 처리 중 오류가 발생했습니다.');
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
