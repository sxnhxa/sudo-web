export default function SignupSuccess({ setCurrentPage }) {
  return (
    <div className="login-section">
      <div className="login-container signup-success-container">
        <div className="success-icon-wrapper">
          <div className="success-checkmark">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" className="checkmark-svg">
              <circle cx="26" cy="26" r="25" fill="none" className="checkmark-circle" />
              <path fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" className="checkmark-check" />
            </svg>
          </div>
        </div>

        <h2 className="success-title">Welcome to SUDO!</h2>
        <p className="success-message">

        </p>

        <button
          onClick={() => setCurrentPage('login')}
          className="login-submit-btn success-btn"
        >
          로그인 하러가기
        </button>
      </div>
    </div>
  );
}
