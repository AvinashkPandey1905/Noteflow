import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Sidebar from './Sidebar';
import SearchModal from '../common/SearchModal';
import { toggleSidebar } from '../../features/ui/uiSlice';
import { HiOutlineMenuAlt2 } from 'react-icons/hi';

export default function AppLayout() {
  const { sidebarOpen, searchOpen } = useSelector((s) => s.ui);
  const dispatch = useDispatch();

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main" style={{ marginLeft: sidebarOpen ? 'var(--sidebar-width)' : 0 }}>
        {!sidebarOpen && (
          <button className="sidebar-open-btn" onClick={() => dispatch(toggleSidebar())}>
            <HiOutlineMenuAlt2 size={20} />
          </button>
        )}
        <Outlet />
      </main>
      {searchOpen && <SearchModal />}

      <style>{`
        .app-layout { display: flex; min-height: 100vh; }
        .app-main {
          flex: 1; min-height: 100vh; transition: margin-left var(--transition-normal);
          position: relative;
        }
        .sidebar-open-btn {
          position: fixed; top: 12px; left: 12px; z-index: 40;
          background: var(--bg-card); border: 1px solid var(--border-color);
          border-radius: var(--radius-md); padding: 6px 8px; cursor: pointer;
          color: var(--text-secondary); display: flex; align-items: center;
          box-shadow: var(--shadow-sm); transition: all var(--transition-fast);
        }
        .sidebar-open-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
      `}</style>
    </div>
  );
}
