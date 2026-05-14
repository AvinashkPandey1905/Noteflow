import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  const saved = localStorage.getItem('noteflow-theme');
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: getInitialTheme(),
    sidebarOpen: true,
    sidebarWidth: 260,
    searchOpen: false,
    settingsOpen: false,
    shareModalOpen: false,
    versionHistoryOpen: false,
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('noteflow-theme', state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('noteflow-theme', action.payload);
      document.documentElement.setAttribute('data-theme', action.payload);
    },
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen: (state, action) => { state.sidebarOpen = action.payload; },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen; },
    setSearchOpen: (state, action) => { state.searchOpen = action.payload; },
    setSettingsOpen: (state, action) => { state.settingsOpen = action.payload; },
    setShareModalOpen: (state, action) => { state.shareModalOpen = action.payload; },
    setVersionHistoryOpen: (state, action) => { state.versionHistoryOpen = action.payload; },
  },
});

export const {
  toggleTheme, setTheme, toggleSidebar, setSidebarOpen,
  toggleSearch, setSearchOpen, setSettingsOpen, setShareModalOpen, setVersionHistoryOpen,
} = uiSlice.actions;
export default uiSlice.reducer;
