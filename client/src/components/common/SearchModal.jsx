import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setSearchOpen } from '../../features/ui/uiSlice';
import { documentService } from '../../services/services';
import { HiOutlineSearch, HiOutlineDocumentText } from 'react-icons/hi';

export default function SearchModal() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentWorkspace } = useSelector((s) => s.workspace);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') dispatch(setSearchOpen(false)); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [dispatch]);

  useEffect(() => {
    if (!query.trim() || !currentWorkspace) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await documentService.getDocuments({
          workspace: currentWorkspace._id, search: query, parent: 'all'
        });
        setResults(data.data || []);
      } catch { setResults([]); }
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, currentWorkspace]);

  const handleSelect = (docId) => {
    navigate(`/doc/${docId}`);
    dispatch(setSearchOpen(false));
  };

  return (
    <>
      <div className="search-overlay" onClick={() => dispatch(setSearchOpen(false))} />
      <div className="search-modal animate-fade-in-scale">
        <div className="search-input-wrap">
          <HiOutlineSearch size={18} className="search-icon" />
          <input ref={inputRef} type="text" placeholder="Search pages..." value={query} onChange={(e) => setQuery(e.target.value)} className="search-input" />
          <kbd className="search-esc">ESC</kbd>
        </div>
        <div className="search-results">
          {loading && <div className="search-loading">Searching...</div>}
          {!loading && query && results.length === 0 && <div className="search-empty">No pages found</div>}
          {results.map((doc) => (
            <button key={doc._id} className="search-result-item" onClick={() => handleSelect(doc._id)}>
              <span className="search-result-icon">{doc.icon || <HiOutlineDocumentText />}</span>
              <span className="search-result-title">{doc.title || 'Untitled'}</span>
            </button>
          ))}
        </div>
      </div>
      <style>{`
        .search-overlay { position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:200; backdrop-filter:blur(2px); }
        .search-modal {
          position:fixed;top:20%;left:50%;transform:translateX(-50%);z-index:201;
          width:90%;max-width:560px;background:var(--bg-card);border:1px solid var(--border-color);
          border-radius:var(--radius-lg);box-shadow:var(--shadow-xl);overflow:hidden;
        }
        .search-input-wrap {
          display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid var(--border-color);gap:10px;
        }
        .search-icon { color:var(--text-tertiary);flex-shrink:0; }
        .search-input {
          flex:1;border:none;background:transparent;color:var(--text-primary);
          font-size:1rem;font-family:var(--font-primary);outline:none;
        }
        .search-input::placeholder { color:var(--text-placeholder); }
        .search-esc { font-size:0.65rem;color:var(--text-tertiary);background:var(--bg-tertiary);padding:2px 6px;border-radius:4px;font-family:var(--font-primary); }
        .search-results { max-height:320px;overflow-y:auto;padding:6px; }
        .search-loading,.search-empty { padding:20px;text-align:center;color:var(--text-tertiary);font-size:0.85rem; }
        .search-result-item {
          display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;
          border:none;background:none;cursor:pointer;border-radius:var(--radius-md);
          color:var(--text-primary);font-size:0.9rem;font-family:var(--font-primary);
          transition:background var(--transition-fast);
        }
        .search-result-item:hover { background:var(--bg-hover); }
        .search-result-icon { font-size:1rem;color:var(--text-tertiary); }
        .search-result-title { overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
      `}</style>
    </>
  );
}
