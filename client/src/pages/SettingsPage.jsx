import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../features/auth/authSlice';
import { updateWorkspace } from '../features/workspace/workspaceSlice';
import { toggleTheme } from '../features/ui/uiSlice';
import { HiOutlineCog, HiOutlineUser, HiOutlineMoon, HiOutlineSun, HiOutlineColorSwatch } from 'react-icons/hi';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { currentWorkspace } = useSelector((s) => s.workspace);
  const { theme } = useSelector((s) => s.ui);
  const [name, setName] = useState(user?.name || '');
  const [wsName, setWsName] = useState(currentWorkspace?.name || '');
  const [saved, setSaved] = useState(false);

  const handleSaveProfile = async () => {
    await dispatch(updateProfile({ name }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveWorkspace = async () => {
    if (currentWorkspace) {
      await dispatch(updateWorkspace({ id: currentWorkspace._id, name: wsName }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-content animate-fade-in-up">
        <h1><HiOutlineCog size={24} /> Settings</h1>

        {saved && <div className="settings-saved">✓ Saved successfully</div>}

        {/* Profile */}
        <section className="settings-section">
          <h2><HiOutlineUser size={18} /> Profile</h2>
          <div className="settings-field">
            <label>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="settings-field">
            <label>Email</label>
            <input type="email" value={user?.email || ''} disabled />
          </div>
          <button className="settings-save-btn" onClick={handleSaveProfile}>Save Profile</button>
        </section>

        {/* Workspace */}
        <section className="settings-section">
          <h2><HiOutlineColorSwatch size={18} /> Workspace</h2>
          <div className="settings-field">
            <label>Workspace Name</label>
            <input type="text" value={wsName} onChange={(e) => setWsName(e.target.value)} />
          </div>
          <button className="settings-save-btn" onClick={handleSaveWorkspace}>Save Workspace</button>
        </section>

        {/* Appearance */}
        <section className="settings-section">
          <h2>{theme === 'dark' ? <HiOutlineMoon size={18} /> : <HiOutlineSun size={18} />} Appearance</h2>
          <div className="settings-theme-toggle">
            <button className={`theme-opt ${theme === 'light' ? 'active' : ''}`} onClick={() => dispatch(toggleTheme())}>
              <HiOutlineSun size={18} /> Light
            </button>
            <button className={`theme-opt ${theme === 'dark' ? 'active' : ''}`} onClick={() => dispatch(toggleTheme())}>
              <HiOutlineMoon size={18} /> Dark
            </button>
          </div>
        </section>
      </div>

      <style>{`
        .settings-page { min-height:100vh;background:var(--bg-editor);padding:40px 24px; }
        .settings-content { max-width:600px;margin:0 auto; }
        .settings-content h1 { display:flex;align-items:center;gap:8px;font-size:1.5rem;color:var(--text-primary);margin-bottom:24px; }
        .settings-saved {
          padding:10px 14px;background:rgba(46,204,113,0.1);border:1px solid rgba(46,204,113,0.3);
          color:var(--accent-success);border-radius:var(--radius-md);font-size:0.85rem;margin-bottom:20px;
        }
        .settings-section {
          background:var(--bg-card);border:1px solid var(--border-color);border-radius:var(--radius-lg);
          padding:24px;margin-bottom:20px;
        }
        .settings-section h2 { display:flex;align-items:center;gap:8px;font-size:1rem;color:var(--text-primary);margin-bottom:16px; }
        .settings-field { margin-bottom:14px; }
        .settings-field label { display:block;font-size:0.8rem;color:var(--text-secondary);margin-bottom:6px;font-weight:500; }
        .settings-field input {
          width:100%;padding:10px 14px;background:var(--bg-input);border:1px solid var(--border-color);
          border-radius:var(--radius-md);color:var(--text-primary);font-size:0.9rem;
          font-family:var(--font-primary);outline:none;transition:border-color var(--transition-fast);
        }
        .settings-field input:focus { border-color:var(--accent-primary); }
        .settings-field input:disabled { opacity:0.5;cursor:not-allowed; }
        .settings-save-btn {
          padding:8px 20px;background:var(--accent-primary);color:white;border:none;
          border-radius:var(--radius-md);cursor:pointer;font-family:var(--font-primary);
          font-size:0.85rem;font-weight:500;transition:opacity var(--transition-fast);
        }
        .settings-save-btn:hover { opacity:0.9; }
        .settings-theme-toggle { display:flex;gap:10px; }
        .theme-opt {
          flex:1;display:flex;align-items:center;justify-content:center;gap:8px;
          padding:12px;background:var(--bg-input);border:2px solid var(--border-color);
          border-radius:var(--radius-md);cursor:pointer;color:var(--text-secondary);
          font-size:0.9rem;font-family:var(--font-primary);transition:all var(--transition-fast);
        }
        .theme-opt:hover { border-color:var(--text-tertiary); }
        .theme-opt.active { border-color:var(--accent-primary);color:var(--accent-primary);background:rgba(35,131,226,0.05); }
      `}</style>
    </div>
  );
}
