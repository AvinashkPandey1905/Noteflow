import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDocuments, deleteDocument, restoreDocument } from '../features/documents/documentSlice';
import { documentService } from '../services/services';
import { HiOutlineTrash, HiOutlineRefresh, HiOutlineDocumentText } from 'react-icons/hi';

export default function TrashPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentWorkspace } = useSelector((s) => s.workspace);
  const [archivedDocs, setArchivedDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentWorkspace) return;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await documentService.getDocuments({
          workspace: currentWorkspace._id, archived: 'true', parent: 'all'
        });
        setArchivedDocs(data.data || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, [currentWorkspace]);

  const handleRestore = async (id) => {
    await dispatch(restoreDocument(id));
    setArchivedDocs((prev) => prev.filter((d) => d._id !== id));
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm('Permanently delete this page? This cannot be undone.')) return;
    await dispatch(deleteDocument({ id, permanent: true }));
    setArchivedDocs((prev) => prev.filter((d) => d._id !== id));
  };

  return (
    <div className="trash-page">
      <div className="trash-content animate-fade-in-up">
        <h1><HiOutlineTrash size={24} /> Trash</h1>
        <p className="trash-desc">Pages you've deleted will appear here. You can restore them or permanently delete them.</p>

        {loading ? (
          <div className="trash-loading"><div className="doc-loading-spinner" /></div>
        ) : archivedDocs.length === 0 ? (
          <div className="trash-empty">
            <HiOutlineTrash size={48} />
            <h3>Trash is empty</h3>
            <p>Pages you delete will show up here</p>
          </div>
        ) : (
          <div className="trash-list">
            {archivedDocs.map((doc) => (
              <div key={doc._id} className="trash-item">
                <span className="trash-item-icon">{doc.icon || '📄'}</span>
                <span className="trash-item-title">{doc.title || 'Untitled'}</span>
                <div className="trash-item-actions">
                  <button onClick={() => handleRestore(doc._id)} title="Restore"><HiOutlineRefresh size={15} /></button>
                  <button className="danger" onClick={() => handlePermanentDelete(doc._id)} title="Delete permanently"><HiOutlineTrash size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .trash-page { min-height:100vh;background:var(--bg-editor);padding:40px 24px; }
        .trash-content { max-width:700px;margin:0 auto; }
        .trash-content h1 { display:flex;align-items:center;gap:8px;font-size:1.5rem;color:var(--text-primary);margin-bottom:6px; }
        .trash-desc { color:var(--text-secondary);font-size:0.85rem;margin-bottom:24px; }
        .trash-loading { text-align:center;padding:40px; }
        .trash-empty { text-align:center;padding:60px 20px;color:var(--text-tertiary);display:flex;flex-direction:column;align-items:center;gap:8px; }
        .trash-empty h3 { color:var(--text-primary); }
        .trash-list { display:flex;flex-direction:column;gap:2px; }
        .trash-item {
          display:flex;align-items:center;gap:10px;padding:10px 14px;
          border-radius:var(--radius-md);transition:background var(--transition-fast);
        }
        .trash-item:hover { background:var(--bg-hover); }
        .trash-item-icon { font-size:1rem; }
        .trash-item-title { flex:1;font-size:0.9rem;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
        .trash-item-actions { display:flex;gap:4px; }
        .trash-item-actions button {
          background:none;border:none;color:var(--text-tertiary);cursor:pointer;
          padding:4px 6px;border-radius:var(--radius-sm);display:flex;
          transition:all var(--transition-fast);
        }
        .trash-item-actions button:hover { background:var(--bg-active);color:var(--accent-primary); }
        .trash-item-actions .danger:hover { color:var(--accent-danger); }
      `}</style>
    </div>
  );
}
