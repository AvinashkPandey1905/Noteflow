import API from './api';

export const authService = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout'),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const workspaceService = {
  getWorkspaces: () => API.get('/workspaces'),
  updateWorkspace: (id, data) => API.put(`/workspaces/${id}`, data),
  addMember: (id, data) => API.post(`/workspaces/${id}/members`, data),
  removeMember: (workspaceId, userId) => API.delete(`/workspaces/${workspaceId}/members/${userId}`),
};

export const documentService = {
  getDocuments: (params) => API.get('/documents', { params }),
  getDocument: (id) => API.get(`/documents/${id}`),
  createDocument: (data) => API.post('/documents', data),
  updateDocument: (id, data) => API.put(`/documents/${id}`, data),
  deleteDocument: (id, permanent = false) => API.delete(`/documents/${id}?permanent=${permanent}`),
  restoreDocument: (id) => API.put(`/documents/${id}/restore`),
  moveDocument: (id, data) => API.put(`/documents/${id}/move`, data),
  duplicateDocument: (id) => API.post(`/documents/${id}/duplicate`),
  generateShareLink: (id) => API.post(`/documents/${id}/share`),
  getDocumentByShareLink: (link) => API.get(`/documents/share/${link}`),
};

export const uploadService = {
  uploadImage: (formData) => API.post('/uploads/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const commentService = {
  getComments: (documentId) => API.get(`/comments/document/${documentId}`),
  createComment: (documentId, data) => API.post(`/comments/document/${documentId}`, data),
  addReply: (commentId, data) => API.post(`/comments/${commentId}/reply`, data),
  resolveComment: (commentId) => API.put(`/comments/${commentId}/resolve`),
  deleteComment: (commentId) => API.delete(`/comments/${commentId}`),
};

export const versionService = {
  getVersions: (documentId) => API.get(`/versions/document/${documentId}`),
  createVersion: (documentId) => API.post(`/versions/document/${documentId}`),
  restoreVersion: (versionId) => API.post(`/versions/${versionId}/restore`),
};
