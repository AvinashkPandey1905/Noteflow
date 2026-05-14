import { useCallback, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { updateDocument, setSaveStatus } from '../features/documents/documentSlice';
import { versionService } from '../services/services';

const SAVE_DELAY = 1500;
const VERSION_INTERVAL = 30;

export function useAutoSave(documentId) {
  const dispatch = useDispatch();
  const saveTimerRef = useRef(null);
  const editCountRef = useRef(0);

  const save = useCallback(async (updates) => {
    if (!documentId) return;
    dispatch(setSaveStatus('saving'));
    try {
      await dispatch(updateDocument({ id: documentId, ...updates })).unwrap();
      dispatch(setSaveStatus('saved'));

      // Auto-version every N saves
      editCountRef.current += 1;
      if (editCountRef.current >= VERSION_INTERVAL) {
        editCountRef.current = 0;
        try { await versionService.createVersion(documentId); } catch {}
      }
    } catch {
      dispatch(setSaveStatus('error'));
    }
  }, [documentId, dispatch]);

  const debouncedSave = useCallback((updates) => {
    dispatch(setSaveStatus('saving'));
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => save(updates), SAVE_DELAY);
  }, [save, dispatch]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return { save, debouncedSave };
}
