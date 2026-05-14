import { useEffect, useRef, useCallback, useState } from 'react';
import { io } from 'socket.io-client';

export function useSocket(documentId, user) {
  const socketRef = useRef(null);
  const [activeUsers, setActiveUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!documentId || !user) return;

    socketRef.current = io('/', { withCredentials: true, transports: ['websocket', 'polling'] });

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      socketRef.current.emit('join-document', { documentId, user });
    });

    socketRef.current.on('disconnect', () => setIsConnected(false));
    socketRef.current.on('active-users', (users) => setActiveUsers(users));

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave-document', { documentId });
        socketRef.current.disconnect();
      }
    };
  }, [documentId, user]);

  const emitContentUpdate = useCallback((content) => {
    if (socketRef.current && documentId) {
      socketRef.current.emit('content-update', { documentId, content, userId: user?._id });
    }
  }, [documentId, user]);

  const emitTitleUpdate = useCallback((title) => {
    if (socketRef.current && documentId) {
      socketRef.current.emit('title-update', { documentId, title, userId: user?._id });
    }
  }, [documentId, user]);

  const onContentChanged = useCallback((callback) => {
    if (socketRef.current) socketRef.current.on('content-changed', callback);
  }, []);

  const onTitleChanged = useCallback((callback) => {
    if (socketRef.current) socketRef.current.on('title-changed', callback);
  }, []);

  return { activeUsers, isConnected, emitContentUpdate, emitTitleUpdate, onContentChanged, onTitleChanged };
}
