import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import documentReducer from '../features/documents/documentSlice';
import workspaceReducer from '../features/workspace/workspaceSlice';
import uiReducer from '../features/ui/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    documents: documentReducer,
    workspace: workspaceReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['documents/setCurrentDocument'],
      },
    }),
});
