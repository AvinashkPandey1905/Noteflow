import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchDocument, updateDocument, setSaveStatus } from '../features/documents/documentSlice';
import { setShareModalOpen, setVersionHistoryOpen } from '../features/ui/uiSlice';
import { useAutoSave } from '../hooks/useAutoSave';
import { useSocket } from '../hooks/useSocket';
import NoteEditor from '../components/editor/NoteEditor';
import {
  HiOutlineStar, HiOutlineShare, HiOutlineClock, HiOutlineDotsHorizontal,
  HiOutlinePhotograph, HiOutlineEmojiHappy, HiOutlineChevronRight
} from 'react-icons/hi';

const EMOJI_LIST = ['📄','📝','📋','📌','📎','🗂️','📁','💡','🎯','🚀','⭐','🔥','💎','🎨','📊','📈','🛠️','💻','🌟','✨','📚','🎓','🏆','❤️','🧠','🌍','🎵','🎬'];

export default function DocumentPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentDocument, saveStatus, loading } = useSelector((s) => s.documents);
  const { user } = useSelector((s) => s.auth);
  const { theme } = useSelector((s) => s.ui);
  const { debouncedSave } = useAutoSave(id);
  const { activeUsers } = useSocket(id, user);
  const [title, setTitle] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showCoverInput, setShowCoverInput] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (id) dispatch(fetchDocument(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (currentDocument) setTitle(currentDocument.title || '');
  }, [currentDocument?._id]);

  const handleTitleChange = useCallback((e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    debouncedSave({ title: newTitle });
  }, [debouncedSave]);

  const handleContentChange = useCallback((blocks) => {
    debouncedSave({ content: blocks });
  }, [debouncedSave]);

  const handleIconSelect = (icon) => {
    setShowIconPicker(false);
    dispatch(updateDocument({ id, icon }));
  };

  const handleToggleFavorite = () => {
    dispatch(updateDocument({ id, isFavorite: !currentDocument?.isFavorite }));
  };

  if (loading && !currentDocument) {
    return (
      <div className="doc-loading">
        <div className="doc-loading-spinner" />
        <p>Loading document...</p>
      </div>
    );
  }

  if (!currentDocument) {
    return (
      <div className="doc-not-found">
        <h2>Document not found</h2>
        <p>This document may have been deleted or you don't have access.</p>
        <button onClick={() => navigate('/')}>Go Home</button>
      </div>
    );
  }

  return (
    <div className="doc-page">
      {/* Top Bar */}
      <div className="doc-topbar">
        <div className="doc-breadcrumbs">
          {currentDocument.breadcrumbs?.map((crumb, i) => (
            <span key={crumb._id} className="doc-breadcrumb">
              <button onClick={() => navigate(`/doc/${crumb._id}`)}>
                {crumb.icon || '📄'} {crumb.title || 'Untitled'}
              </button>
              <HiOutlineChevronRight size={12} />
            </span>
          ))}
          <span className="doc-breadcrumb-current">{currentDocument.icon} {title || 'Untitled'}</span>
        </div>

        <div className="doc-topbar-actions">
          {/* Active Users */}
          {activeUsers.length > 1 && (
            <div className="doc-active-users">
              {activeUsers.slice(0, 3).map((u, i) => (
                <div key={i} className="doc-user-dot" style={{ background: u.color }} title={u.name}>
                  {u.name?.charAt(0)}
                </div>
              ))}
              {activeUsers.length > 3 && <span className="doc-user-count">+{activeUsers.length - 3}</span>}
            </div>
          )}

          {/* Save Status */}
          <span className={`doc-save-status ${saveStatus}`}>
            {saveStatus === 'saving' && '⏳ Saving...'}
            {saveStatus === 'saved' && '✓ Saved'}
            {saveStatus === 'error' && '⚠ Error'}
          </span>

          <button className="doc-action-btn" onClick={handleToggleFavorite} title="Favorite">
            <HiOutlineStar size={16} className={currentDocument.isFavorite ? 'starred' : ''} />
          </button>
          <button className="doc-action-btn" onClick={() => dispatch(setShareModalOpen(true))} title="Share">
            <HiOutlineShare size={16} />
          </button>
          <button className="doc-action-btn" onClick={() => dispatch(setVersionHistoryOpen(true))} title="History">
            <HiOutlineClock size={16} />
          </button>
          <button className="doc-action-btn" onClick={() => setMenuOpen(!menuOpen)} title="More">
            <HiOutlineDotsHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Cover Image */}
      {currentDocument.coverImage && (
        <div className="doc-cover" style={{ backgroundImage: `url(${currentDocument.coverImage})` }}>
          <button className="doc-cover-change" onClick={() => setShowCoverInput(true)}>Change cover</button>
        </div>
      )}

      {/* Document Content */}
      <div className="doc-content">
        {/* Icon & Controls */}
        <div className="doc-header-controls">
          {currentDocument.icon ? (
            <button className="doc-icon-btn" onClick={() => setShowIconPicker(!showIconPicker)}>
              <span className="doc-icon-large">{currentDocument.icon}</span>
            </button>
          ) : (
            <div className="doc-header-actions">
              <button className="doc-add-btn" onClick={() => setShowIconPicker(true)}>
                <HiOutlineEmojiHappy size={15} /> Add icon
              </button>
              {!currentDocument.coverImage && (
                <button className="doc-add-btn" onClick={() => setShowCoverInput(true)}>
                  <HiOutlinePhotograph size={15} /> Add cover
                </button>
              )}
            </div>
          )}

          {showIconPicker && (
            <>
              <div className="emoji-overlay" onClick={() => setShowIconPicker(false)} />
              <div className="emoji-picker">
                <div className="emoji-grid">
                  {EMOJI_LIST.map((e) => (
                    <button key={e} onClick={() => handleIconSelect(e)} className="emoji-item">{e}</button>
                  ))}
                </div>
                <button className="emoji-remove" onClick={() => handleIconSelect('')}>Remove icon</button>
              </div>
            </>
          )}
        </div>

        {/* Title */}
        <input
          className="doc-title-input"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled"
          autoFocus={!title}
        />

        {/* Editor */}
        <NoteEditor
          content={currentDocument.content}
          onChange={handleContentChange}
          editable={true}
        />
      </div>

      <style>{`
        .doc-page { min-height:100vh;background:var(--bg-editor); }
        .doc-topbar {
          position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:space-between;
          padding:8px 16px;background:var(--bg-editor);border-bottom:1px solid transparent;
          backdrop-filter:blur(8px);min-height:44px;
        }
        .doc-breadcrumbs { display:flex;align-items:center;gap:4px;font-size:0.8rem;color:var(--text-tertiary);overflow:hidden; }
        .doc-breadcrumb { display:flex;align-items:center;gap:4px; }
        .doc-breadcrumb button {
          background:none;border:none;color:var(--text-tertiary);cursor:pointer;font-size:0.8rem;
          font-family:var(--font-primary);padding:2px 4px;border-radius:var(--radius-sm);
          white-space:nowrap;transition:all var(--transition-fast);
        }
        .doc-breadcrumb button:hover { background:var(--bg-hover);color:var(--text-primary); }
        .doc-breadcrumb-current { color:var(--text-secondary);font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
        .doc-topbar-actions { display:flex;align-items:center;gap:4px; }
        .doc-save-status { font-size:0.75rem;color:var(--text-tertiary);padding:2px 8px; }
        .doc-save-status.saving { color:var(--accent-warning); }
        .doc-save-status.saved { color:var(--accent-success); }
        .doc-save-status.error { color:var(--accent-danger); }
        .doc-action-btn {
          background:none;border:none;color:var(--text-tertiary);cursor:pointer;
          padding:5px 7px;border-radius:var(--radius-sm);display:flex;
          transition:all var(--transition-fast);
        }
        .doc-action-btn:hover { background:var(--bg-hover);color:var(--text-primary); }
        .doc-action-btn .starred { color:#f7b731;fill:#f7b731; }
        .doc-active-users { display:flex;align-items:center;margin-right:8px; }
        .doc-user-dot {
          width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;
          color:white;font-size:0.65rem;font-weight:700;margin-left:-6px;border:2px solid var(--bg-editor);
        }
        .doc-user-count { font-size:0.7rem;color:var(--text-tertiary);margin-left:4px; }
        .doc-cover {
          width:100%;height:200px;background-size:cover;background-position:center;position:relative;
        }
        .doc-cover-change {
          position:absolute;bottom:12px;right:12px;background:rgba(0,0,0,0.6);color:white;
          border:none;padding:4px 10px;border-radius:var(--radius-sm);font-size:0.75rem;cursor:pointer;
          opacity:0;transition:opacity var(--transition-fast);font-family:var(--font-primary);
        }
        .doc-cover:hover .doc-cover-change { opacity:1; }
        .doc-content { max-width:850px;margin:0 auto;padding:40px 24px 0; }
        .doc-header-controls { position:relative;margin-bottom:8px; }
        .doc-icon-btn {
          background:none;border:none;cursor:pointer;padding:4px;border-radius:var(--radius-md);
          transition:background var(--transition-fast);
        }
        .doc-icon-btn:hover { background:var(--bg-hover); }
        .doc-icon-large { font-size:3.5rem; }
        .doc-header-actions { display:flex;gap:8px;opacity:0;transition:opacity var(--transition-fast); }
        .doc-content:hover .doc-header-actions { opacity:1; }
        .doc-add-btn {
          display:flex;align-items:center;gap:4px;background:none;border:none;
          color:var(--text-tertiary);cursor:pointer;font-size:0.8rem;padding:4px 8px;
          border-radius:var(--radius-sm);font-family:var(--font-primary);
          transition:all var(--transition-fast);
        }
        .doc-add-btn:hover { background:var(--bg-hover);color:var(--text-secondary); }
        .emoji-overlay { position:fixed;inset:0;z-index:50; }
        .emoji-picker {
          position:absolute;top:100%;left:0;z-index:51;background:var(--bg-card);
          border:1px solid var(--border-color);border-radius:var(--radius-lg);
          padding:12px;box-shadow:var(--shadow-lg);width:280px;
        }
        .emoji-grid { display:grid;grid-template-columns:repeat(7,1fr);gap:4px; }
        .emoji-item {
          width:32px;height:32px;display:flex;align-items:center;justify-content:center;
          border:none;background:none;cursor:pointer;font-size:1.2rem;border-radius:var(--radius-sm);
          transition:background var(--transition-fast);
        }
        .emoji-item:hover { background:var(--bg-hover); }
        .emoji-remove {
          width:100%;margin-top:8px;padding:6px;border:none;background:none;
          color:var(--text-tertiary);font-size:0.8rem;cursor:pointer;border-radius:var(--radius-sm);
          font-family:var(--font-primary);transition:all var(--transition-fast);
        }
        .emoji-remove:hover { background:rgba(235,87,87,0.1);color:var(--accent-danger); }
        .doc-title-input {
          width:100%;border:none;background:transparent;font-size:2.5rem;font-weight:700;
          color:var(--text-primary);font-family:var(--font-primary);outline:none;
          padding:4px 0;margin-bottom:16px;line-height:1.2;
        }
        .doc-title-input::placeholder { color:var(--text-placeholder); }
        .doc-loading,.doc-not-found {
          display:flex;flex-direction:column;align-items:center;justify-content:center;
          min-height:60vh;color:var(--text-tertiary);gap:12px;
        }
        .doc-loading-spinner {
          width:32px;height:32px;border:3px solid var(--border-color);
          border-top-color:var(--accent-primary);border-radius:50%;animation:spin 0.8s linear infinite;
        }
        .doc-not-found h2 { color:var(--text-primary);font-size:1.3rem; }
        .doc-not-found button {
          padding:8px 20px;background:var(--accent-primary);color:white;border:none;
          border-radius:var(--radius-md);cursor:pointer;font-family:var(--font-primary);
          font-size:0.9rem;transition:opacity var(--transition-fast);
        }
        .doc-not-found button:hover { opacity:0.9; }
      `}</style>
    </div>
  );
}
