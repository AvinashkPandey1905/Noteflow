import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../features/auth/authSlice';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const result = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(result)) navigate('/');
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-orb auth-orb-3" />
      </div>
      <div className="auth-container animate-fade-in-up">
        <div className="auth-header">
          <div className="auth-logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="url(#grad1)" />
              <path d="M12 14h16M12 20h12M12 26h8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <defs><linearGradient id="grad1" x1="0" y1="0" x2="40" y2="40"><stop stopColor="#2383e2" /><stop offset="1" stopColor="#9b59b6" /></linearGradient></defs>
            </svg>
            <span className="auth-logo-text">NoteFlow</span>
          </div>
          <h1>Welcome back</h1>
          <p>Sign in to continue to your workspace</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-input-group">
            <HiOutlineMail className="auth-input-icon" />
            <input
              id="login-email" type="email" placeholder="Email address"
              value={email} onChange={(e) => setEmail(e.target.value)} required
            />
          </div>
          <div className="auth-input-group">
            <HiOutlineLockClosed className="auth-input-icon" />
            <input
              id="login-password" type={showPassword ? 'text' : 'password'} placeholder="Password"
              value={password} onChange={(e) => setPassword(e.target.value)} required
            />
            <button type="button" className="auth-toggle-pw" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
            </button>
          </div>
          <button id="login-submit" type="submit" className="auth-btn" disabled={loading}>
            {loading ? <span className="auth-spinner" /> : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh; display: flex; align-items: center; justify-content: center;
          background: var(--bg-primary); position: relative; overflow: hidden; padding: 20px;
        }
        .auth-bg { position: absolute; inset: 0; z-index: 0; }
        .auth-orb {
          position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.15;
        }
        .auth-orb-1 { width: 500px; height: 500px; background: #2383e2; top: -10%; left: -10%; }
        .auth-orb-2 { width: 400px; height: 400px; background: #9b59b6; bottom: -10%; right: -10%; }
        .auth-orb-3 { width: 300px; height: 300px; background: #e91e8c; top: 50%; left: 50%; transform: translate(-50%, -50%); }
        .auth-container {
          position: relative; z-index: 1; width: 100%; max-width: 420px;
          background: var(--bg-card); border: 1px solid var(--border-color);
          border-radius: var(--radius-xl); padding: 40px; box-shadow: var(--shadow-xl);
        }
        .auth-header { text-align: center; margin-bottom: 32px; }
        .auth-logo { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 24px; }
        .auth-logo-text { font-size: 1.5rem; font-weight: 800; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .auth-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
        .auth-header p { color: var(--text-secondary); font-size: 0.9rem; }
        .auth-error {
          background: rgba(235, 87, 87, 0.1); border: 1px solid rgba(235, 87, 87, 0.3);
          color: var(--accent-danger); padding: 10px 14px; border-radius: var(--radius-md);
          font-size: 0.85rem; margin-bottom: 16px; text-align: center;
        }
        .auth-form { display: flex; flex-direction: column; gap: 14px; }
        .auth-input-group {
          position: relative; display: flex; align-items: center;
          background: var(--bg-input); border: 1px solid var(--border-color);
          border-radius: var(--radius-md); transition: border-color var(--transition-fast);
        }
        .auth-input-group:focus-within { border-color: var(--accent-primary); box-shadow: 0 0 0 3px rgba(35, 131, 226, 0.1); }
        .auth-input-icon { position: absolute; left: 14px; color: var(--text-tertiary); font-size: 1.1rem; }
        .auth-input-group input {
          width: 100%; padding: 12px 14px 12px 42px; border: none; background: transparent;
          color: var(--text-primary); font-size: 0.95rem; font-family: var(--font-primary); outline: none;
        }
        .auth-input-group input::placeholder { color: var(--text-placeholder); }
        .auth-toggle-pw { background: none; border: none; position: absolute; right: 12px; color: var(--text-tertiary); cursor: pointer; padding: 4px; font-size: 1.1rem; display: flex; }
        .auth-toggle-pw:hover { color: var(--text-secondary); }
        .auth-btn {
          width: 100%; padding: 12px; border: none; border-radius: var(--radius-md);
          background: var(--accent-gradient); color: white; font-size: 0.95rem; font-weight: 600;
          font-family: var(--font-primary); cursor: pointer; transition: opacity var(--transition-fast), transform var(--transition-fast);
          display: flex; align-items: center; justify-content: center; margin-top: 4px;
        }
        .auth-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .auth-btn:active:not(:disabled) { transform: translateY(0); }
        .auth-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .auth-spinner {
          width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite;
        }
        .auth-footer { text-align: center; margin-top: 24px; color: var(--text-secondary); font-size: 0.85rem; }
        .auth-footer a { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
        .auth-footer a:hover { text-decoration: underline; }
      `}</style>
    </div>
  );
}
