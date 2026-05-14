import { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchDocuments, createDocument, deleteDocument } from '../../features/documents/documentSlice';
import { logoutUser } from '../../features/auth/authSlice';
import { toggleTheme, toggleSearch, toggleSidebar } from '../../features/ui/uiSlice';
import {
  HiOutlinePlus, HiOutlineSearch, HiOutlineCog, HiOutlineStar,
  HiOutlineTrash, HiOutlineChevronRight, HiOutlineChevronDown,
  HiOutlineDocumentText, HiOutlineMoon, HiOutlineSun, HiOutlineLogout,
  HiOutlineDotsHorizontal, HiOutlineHome
} from 'react-icons/hi';

export default function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id: activeDocId } = useParams();
  const { documents } = useSelector((s) => s.documents);
  const { user } = useSelector((s) => s.auth);
  const { currentWorkspace } = useSelector((s) => s.workspace);
  const { theme, sidebarOpen } = useSelector((s) => s.ui);
  const [expandedDocs, setExpandedDocs] = useState({});
  const [hoveredDoc, setHoveredDoc] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);

  useEffect(() => {
    if (currentWorkspace) {
      dispatch(fetchDocuments({ workspace: currentWorkspace._id }));
    }
  }, [currentWorkspace, dispatch]);

  const handleNewPage = async (parentId = null) => {
    if (!currentWorkspace) return;
    const result = await dispatch(createDocument({ workspace: currentWorkspace._id, parent: parentId }));
    if (createDocument.fulfilled.match(result)) {
      navigate(`/doc/${result.payload._id}`);
      if (parentId) setExpandedDocs((p) => ({ ...p, [parentId]: true }));
    }
  };

  const handleDelete = async (docId) => {
    await dispatch(deleteDocument({ id: docId }));
    if (activeDocId === docId) navigate('/');
    setContextMenu(null);
  };

  const toggleExpand = (docId) => {
    setExpandedDocs((p) => ({ ...p, [docId]: !p[docId] }));
    if (!expandedDocs[docId] && currentWorkspace) {
      dispatch(fetchDocuments({ workspace: currentWorkspace._id, parent: docId }));
    }
  };

  const rootDocs = documents.filter((d) => !d.parent && !d.isArchived);

  const renderDocItem = useCallback((doc, depth = 0) => {
    const isActive = activeDocId === doc._id;
    const isExpanded = expandedDocs[doc._id];
    const isHovered = hoveredDoc === doc._id;
    const children = documents.filter((d) => d.parent === doc._id && !d.isArchived);

    return (
      <div key={doc._id}>
        <div
          className={`sidebar-doc-item ${isActive ? 'active' : ''}`}
          style={{ paddingLeft: `${12 + depth * 16}px` }}
          onMouseEnter={() => setHoveredDoc(doc._id)}
          onMouseLeave={() => setHoveredDoc(null)}
          onClick={() => navigate(`/doc/${doc._id}`)}
          onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, docId: doc._id }); }}
        >
          <button className="sidebar-expand-btn" onClick={(e) => { e.stopPropagation(); toggleExpand(doc._id); }}>
            {doc.hasChildren || children.length > 0 ? (isExpanded ? <HiOutlineChevronDown size={12} /> : <HiOutlineChevronRight size={12} />) : <span style={{ width: 12 }} />}
          </button>
          <span className="sidebar-doc-icon">{doc.icon || '📄'}</span>
          <span className="sidebar-doc-title">{doc.title || 'Untitled'}</span>
          {isHovered && (
            <div className="sidebar-doc-actions" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => handleNewPage(doc._id)} title="Add sub-page"><HiOutlinePlus size={14} /></button>
              <button onClick={() => setContextMenu({ x: 0, y: 0, docId: doc._id, inline: true })} title="More"><HiOutlineDotsHorizontal size={14} /></button>
            </div>
          )}
        </div>
        {isExpanded && children.map((child) => renderDocItem(child, depth + 1))}
      </div>
    );
  }, [activeDocId, expandedDocs, hoveredDoc, documents, navigate, dispatch]);

  if (!sidebarOpen) return null;

  return (
    <>
      <aside className="sidebar">
        {/* Workspace Header */}
        <div className="sidebar-header">
          <div className="sidebar-workspace" onClick={() => navigate('/')}>
            <span className="sidebar-ws-icon">{currentWorkspace?.icon || '📝'}</span>
            <span className="sidebar-ws-name">{currentWorkspace?.name || 'My Workspace'}</span>
          </div>
          <button className="sidebar-collapse-btn" onClick={() => dispatch(toggleSidebar())} title="Collapse sidebar">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 3h12v1.5H2zM2 7.25h8v1.5H2zM2 11.5h12V13H2z"/></svg>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="sidebar-actions">
          <button className="sidebar-action-btn" onClick={() => dispatch(toggleSearch())}>
            <HiOutlineSearch size={16} /> <span>Search</span>
            <kbd>⌘K</kbd>
          </button>
          <button className="sidebar-action-btn" onClick={() => navigate('/')}>
            <HiOutlineHome size={16} /> <span>Home</span>
          </button>
        </div>

        {/* Favorites */}
        {documents.filter(d => d.isFavorite).length > 0 && (
          <div className="sidebar-section">
            <div className="sidebar-section-title">
              <HiOutlineStar size={13} /> Favorites
            </div>
            {documents.filter(d => d.isFavorite && !d.isArchived).map((doc) => (
              <div key={doc._id} className={`sidebar-doc-item ${activeDocId === doc._id ? 'active' : ''}`} onClick={() => navigate(`/doc/${doc._id}`)}>
                <span className="sidebar-doc-icon">{doc.icon || '📄'}</span>
                <span className="sidebar-doc-title">{doc.title || 'Untitled'}</span>
              </div>
            ))}
          </div>
        )}

        {/* Pages */}
        <div className="sidebar-section">
          <div className="sidebar-section-header">
            <span className="sidebar-section-title">Pages</span>
            <button className="sidebar-add-btn" onClick={() => handleNewPage()} title="New page">
              <HiOutlinePlus size={14} />
            </button>
          </div>
          <div className="sidebar-doc-list">
            {rootDocs.length === 0 ? (
              <div className="sidebar-empty">
                <p>No pages yet</p>
                <button onClick={() => handleNewPage()}>Create your first page</button>
              </div>
            ) : (
              rootDocs.map((doc) => renderDocItem(doc))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="sidebar-footer-btn" onClick={() => dispatch(toggleTheme())}>
            {theme === 'dark' ? <HiOutlineSun size={16} /> : <HiOutlineMoon size={16} />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
          <button className="sidebar-footer-btn" onClick={() => navigate('/settings')}>
            <HiOutlineCog size={16} /> <span>Settings</span>
          </button>
          <button className="sidebar-footer-btn" onClick={() => navigate('/trash')}>
            <HiOutlineTrash size={16} /> <span>Trash</span>
          </button>
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            <span className="sidebar-user-name">{user?.name || 'User'}</span>
            <button className="sidebar-logout-btn" onClick={() => { dispatch(logoutUser()); navigate('/login'); }} title="Logout">
              <HiOutlineLogout size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div className="ctx-overlay" onClick={() => setContextMenu(null)} />
          <div className="ctx-menu" style={contextMenu.inline ? {} : { position: 'fixed', top: contextMenu.y, left: contextMenu.x }}>
            <button onClick={() => { handleNewPage(contextMenu.docId); setContextMenu(null); }}><HiOutlinePlus size={14} /> Add sub-page</button>
            <button className="ctx-danger" onClick={() => handleDelete(contextMenu.docId)}><HiOutlineTrash size={14} /> Delete</button>
          </div>
        </>
      )}

      <style>{`
        .sidebar {
          width: var(--sidebar-width); height: 100vh; background: var(--bg-sidebar);
          border-right: 1px solid var(--border-color); display: flex; flex-direction: column;
          position: fixed; left: 0; top: 0; z-index: 50;
          transition: transform var(--transition-normal);
          overflow: hidden;
        }
        .sidebar-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 12px 8px; border-bottom: 1px solid var(--border-light);
        }
        .sidebar-workspace {
          display: flex; align-items: center; gap: 8px; cursor: pointer;
          padding: 4px 8px; border-radius: var(--radius-md);
          transition: background var(--transition-fast);
        }
        .sidebar-workspace:hover { background: var(--bg-hover); }
        .sidebar-ws-icon { font-size: 1.1rem; }
        .sidebar-ws-name { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
        .sidebar-collapse-btn {
          background: none; border: none; color: var(--text-tertiary); cursor: pointer;
          padding: 4px; border-radius: var(--radius-sm); display: flex; align-items: center;
          transition: all var(--transition-fast);
        }
        .sidebar-collapse-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
        .sidebar-actions { padding: 8px; display: flex; flex-direction: column; gap: 2px; }
        .sidebar-action-btn {
          display: flex; align-items: center; gap: 8px; padding: 6px 10px;
          border: none; background: none; color: var(--text-secondary); cursor: pointer;
          border-radius: var(--radius-md); font-size: 0.85rem; font-family: var(--font-primary);
          transition: all var(--transition-fast); width: 100%; text-align: left;
        }
        .sidebar-action-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
        .sidebar-action-btn kbd {
          margin-left: auto; font-size: 0.7rem; color: var(--text-tertiary);
          background: var(--bg-tertiary); padding: 2px 6px; border-radius: 4px;
          font-family: var(--font-primary);
        }
        .sidebar-section { padding: 4px 8px; flex: 1; overflow-y: auto; }
        .sidebar-section-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 4px 6px; margin-bottom: 2px;
        }
        .sidebar-section-title {
          font-size: 0.7rem; font-weight: 600; color: var(--text-tertiary);
          text-transform: uppercase; letter-spacing: 0.5px;
          display: flex; align-items: center; gap: 4px;
        }
        .sidebar-add-btn {
          background: none; border: none; color: var(--text-tertiary); cursor: pointer;
          padding: 2px; border-radius: var(--radius-sm); display: flex;
          transition: all var(--transition-fast);
        }
        .sidebar-add-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
        .sidebar-doc-list { display: flex; flex-direction: column; gap: 1px; }
        .sidebar-doc-item {
          display: flex; align-items: center; gap: 4px; padding: 5px 8px;
          border-radius: var(--radius-md); cursor: pointer; position: relative;
          transition: background var(--transition-fast); min-height: 30px;
        }
        .sidebar-doc-item:hover { background: var(--bg-hover); }
        .sidebar-doc-item.active { background: var(--bg-active); }
        .sidebar-expand-btn {
          background: none; border: none; color: var(--text-tertiary); cursor: pointer;
          padding: 2px; display: flex; align-items: center; flex-shrink: 0;
          border-radius: 2px; transition: all var(--transition-fast);
        }
        .sidebar-expand-btn:hover { background: var(--bg-active); }
        .sidebar-doc-icon { font-size: 0.85rem; flex-shrink: 0; }
        .sidebar-doc-title {
          font-size: 0.83rem; color: var(--text-secondary); white-space: nowrap;
          overflow: hidden; text-overflow: ellipsis; flex: 1;
        }
        .sidebar-doc-item.active .sidebar-doc-title { color: var(--text-primary); font-weight: 500; }
        .sidebar-doc-actions {
          display: flex; gap: 2px; position: absolute; right: 6px;
          background: var(--bg-hover); border-radius: var(--radius-sm); padding: 1px;
        }
        .sidebar-doc-actions button {
          background: none; border: none; color: var(--text-tertiary); cursor: pointer;
          padding: 2px 4px; border-radius: 2px; display: flex;
          transition: all var(--transition-fast);
        }
        .sidebar-doc-actions button:hover { background: var(--bg-active); color: var(--text-primary); }
        .sidebar-empty {
          text-align: center; padding: 20px 10px; color: var(--text-tertiary); font-size: 0.8rem;
        }
        .sidebar-empty button {
          margin-top: 8px; padding: 6px 14px; border: 1px dashed var(--border-color);
          background: transparent; color: var(--accent-primary); border-radius: var(--radius-md);
          cursor: pointer; font-size: 0.8rem; font-family: var(--font-primary);
          transition: all var(--transition-fast);
        }
        .sidebar-empty button:hover { border-color: var(--accent-primary); background: rgba(35, 131, 226, 0.05); }
        .sidebar-footer {
          border-top: 1px solid var(--border-light); padding: 6px 8px;
          display: flex; flex-direction: column; gap: 1px; margin-top: auto;
        }
        .sidebar-footer-btn {
          display: flex; align-items: center; gap: 8px; padding: 6px 10px;
          border: none; background: none; color: var(--text-secondary); cursor: pointer;
          border-radius: var(--radius-md); font-size: 0.83rem; font-family: var(--font-primary);
          transition: all var(--transition-fast); width: 100%;
        }
        .sidebar-footer-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
        .sidebar-user {
          display: flex; align-items: center; gap: 8px; padding: 8px 10px;
          border-top: 1px solid var(--border-light); margin-top: 4px;
        }
        .sidebar-user-avatar {
          width: 26px; height: 26px; border-radius: var(--radius-full);
          background: var(--accent-gradient); color: white;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
        }
        .sidebar-user-name { font-size: 0.83rem; color: var(--text-primary); font-weight: 500; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sidebar-logout-btn {
          background: none; border: none; color: var(--text-tertiary); cursor: pointer;
          padding: 4px; border-radius: var(--radius-sm); display: flex;
          transition: all var(--transition-fast);
        }
        .sidebar-logout-btn:hover { color: var(--accent-danger); }
        .ctx-overlay { position: fixed; inset: 0; z-index: 100; }
        .ctx-menu {
          position: fixed; z-index: 101; background: var(--bg-card);
          border: 1px solid var(--border-color); border-radius: var(--radius-md);
          padding: 4px; box-shadow: var(--shadow-lg); min-width: 180px;
        }
        .ctx-menu button {
          display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 10px;
          border: none; background: none; color: var(--text-secondary); cursor: pointer;
          font-size: 0.83rem; font-family: var(--font-primary); border-radius: var(--radius-sm);
          transition: all var(--transition-fast);
        }
        .ctx-menu button:hover { background: var(--bg-hover); color: var(--text-primary); }
        .ctx-menu .ctx-danger:hover { background: rgba(235,87,87,0.1); color: var(--accent-danger); }
      `}</style>
    </>
  );
}
