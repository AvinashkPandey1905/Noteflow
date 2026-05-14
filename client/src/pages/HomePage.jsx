import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDocuments, createDocument } from '../features/documents/documentSlice';
import { HiOutlinePlus, HiOutlineDocumentText, HiOutlineClock, HiOutlineStar } from 'react-icons/hi';

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { documents } = useSelector((s) => s.documents);
  const { user } = useSelector((s) => s.auth);
  const { currentWorkspace } = useSelector((s) => s.workspace);

  useEffect(() => {
    if (currentWorkspace) {
      dispatch(fetchDocuments({ workspace: currentWorkspace._id, parent: 'all' }));
    }
  }, [currentWorkspace, dispatch]);

  const handleNewPage = async () => {
    if (!currentWorkspace) return;
    const result = await dispatch(createDocument({ workspace: currentWorkspace._id }));
    if (createDocument.fulfilled.match(result)) navigate(`/doc/${result.payload._id}`);
  };

  const recentDocs = [...documents]
    .filter((d) => !d.isArchived)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8);

  const favoriteDocs = documents.filter((d) => d.isFavorite && !d.isArchived);

  const getTimeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="home-page">
      <div className="home-content animate-fade-in-up">
        {/* Welcome */}
        <div className="home-welcome">
          <h1>
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p>Here's what's happening in your workspace</p>
        </div>

        {/* Quick Actions */}
        <div className="home-quick-actions">
          <button className="home-new-page" onClick={handleNewPage}>
            <div className="home-new-icon">
              <HiOutlinePlus size={24} />
            </div>
            <span>New Page</span>
          </button>
        </div>

        {/* Favorites */}
        {favoriteDocs.length > 0 && (
          <section className="home-section">
            <h2 className="home-section-title"><HiOutlineStar size={16} /> Favorites</h2>
            <div className="home-doc-grid">
              {favoriteDocs.map((doc) => (
                <button key={doc._id} className="home-doc-card" onClick={() => navigate(`/doc/${doc._id}`)}>
                  <span className="home-doc-card-icon">{doc.icon || '📄'}</span>
                  <span className="home-doc-card-title">{doc.title || 'Untitled'}</span>
                  <span className="home-doc-card-time">{getTimeAgo(doc.updatedAt)}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Recently Edited */}
        <section className="home-section">
          <h2 className="home-section-title"><HiOutlineClock size={16} /> Recently Edited</h2>
          {recentDocs.length === 0 ? (
            <div className="home-empty">
              <HiOutlineDocumentText size={48} />
              <h3>No documents yet</h3>
              <p>Create your first page to get started</p>
              <button onClick={handleNewPage}>Create Page</button>
            </div>
          ) : (
            <div className="home-doc-grid">
              {recentDocs.map((doc) => (
                <button key={doc._id} className="home-doc-card" onClick={() => navigate(`/doc/${doc._id}`)}>
                  <span className="home-doc-card-icon">{doc.icon || '📄'}</span>
                  <span className="home-doc-card-title">{doc.title || 'Untitled'}</span>
                  <span className="home-doc-card-time">{getTimeAgo(doc.updatedAt)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <style>{`
        .home-page { min-height:100vh;background:var(--bg-editor);padding:40px 24px; }
        .home-content { max-width:850px;margin:0 auto; }
        .home-welcome { margin-bottom:32px; }
        .home-welcome h1 { font-size:1.8rem;font-weight:700;color:var(--text-primary);margin-bottom:6px; }
        .home-welcome p { color:var(--text-secondary);font-size:0.95rem; }
        .home-quick-actions { display:flex;gap:12px;margin-bottom:40px; }
        .home-new-page {
          display:flex;align-items:center;gap:12px;padding:16px 24px;
          background:var(--bg-card);border:1px solid var(--border-color);border-radius:var(--radius-lg);
          cursor:pointer;transition:all var(--transition-fast);font-family:var(--font-primary);
          color:var(--text-primary);font-size:0.95rem;font-weight:500;
        }
        .home-new-page:hover { border-color:var(--accent-primary);box-shadow:var(--shadow-md); transform:translateY(-1px); }
        .home-new-icon {
          width:44px;height:44px;border-radius:var(--radius-md);
          background:var(--accent-gradient);color:white;
          display:flex;align-items:center;justify-content:center;
        }
        .home-section { margin-bottom:36px; }
        .home-section-title {
          display:flex;align-items:center;gap:6px;font-size:0.8rem;font-weight:600;
          color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;
          margin-bottom:14px;
        }
        .home-doc-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px; }
        .home-doc-card {
          display:flex;flex-direction:column;gap:6px;padding:16px;
          background:var(--bg-card);border:1px solid var(--border-color);
          border-radius:var(--radius-md);cursor:pointer;text-align:left;
          transition:all var(--transition-fast);font-family:var(--font-primary);
        }
        .home-doc-card:hover { border-color:var(--accent-primary);box-shadow:var(--shadow-sm);transform:translateY(-1px); }
        .home-doc-card-icon { font-size:1.5rem; }
        .home-doc-card-title {
          font-size:0.85rem;font-weight:500;color:var(--text-primary);
          white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        }
        .home-doc-card-time { font-size:0.72rem;color:var(--text-tertiary); }
        .home-empty {
          text-align:center;padding:60px 20px;color:var(--text-tertiary);
          display:flex;flex-direction:column;align-items:center;gap:8px;
        }
        .home-empty h3 { color:var(--text-primary);font-size:1.1rem; }
        .home-empty p { font-size:0.85rem; }
        .home-empty button {
          margin-top:12px;padding:8px 20px;background:var(--accent-gradient);color:white;
          border:none;border-radius:var(--radius-md);cursor:pointer;font-family:var(--font-primary);
          font-size:0.9rem;font-weight:500;transition:opacity var(--transition-fast);
        }
        .home-empty button:hover { opacity:0.9; }
      `}</style>
    </div>
  );
}
