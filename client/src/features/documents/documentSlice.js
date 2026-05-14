import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { documentService } from '../../services/services';

export const fetchDocuments = createAsyncThunk('documents/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await documentService.getDocuments(params);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch documents');
  }
});

export const fetchDocument = createAsyncThunk('documents/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await documentService.getDocument(id);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch document');
  }
});

export const createDocument = createAsyncThunk('documents/create', async (docData, { rejectWithValue }) => {
  try {
    const { data } = await documentService.createDocument(docData);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create document');
  }
});

export const updateDocument = createAsyncThunk('documents/update', async ({ id, ...updates }, { rejectWithValue }) => {
  try {
    const { data } = await documentService.updateDocument(id, updates);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update document');
  }
});

export const deleteDocument = createAsyncThunk('documents/delete', async ({ id, permanent }, { rejectWithValue }) => {
  try {
    await documentService.deleteDocument(id, permanent);
    return { id, permanent };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete document');
  }
});

export const restoreDocument = createAsyncThunk('documents/restore', async (id, { rejectWithValue }) => {
  try {
    const { data } = await documentService.restoreDocument(id);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to restore');
  }
});

const documentSlice = createSlice({
  name: 'documents',
  initialState: {
    documents: [],
    currentDocument: null,
    loading: false,
    saving: false,
    saveStatus: 'idle', // idle | saving | saved | error
    error: null,
    searchQuery: '',
  },
  reducers: {
    setCurrentDocument: (state, action) => { state.currentDocument = action.payload; },
    clearCurrentDocument: (state) => { state.currentDocument = null; },
    setSaveStatus: (state, action) => { state.saveStatus = action.payload; },
    setSearchQuery: (state, action) => { state.searchQuery = action.payload; },
    updateDocumentLocally: (state, action) => {
      if (state.currentDocument && state.currentDocument._id === action.payload.id) {
        state.currentDocument = { ...state.currentDocument, ...action.payload.updates };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocuments.pending, (state) => { state.loading = true; })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDocument.pending, (state) => { state.loading = true; })
      .addCase(fetchDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDocument = action.payload;
      })
      .addCase(fetchDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createDocument.fulfilled, (state, action) => {
        state.documents.push(action.payload);
      })
      .addCase(updateDocument.fulfilled, (state, action) => {
        state.saveStatus = 'saved';
        const idx = state.documents.findIndex(d => d._id === action.payload._id);
        if (idx !== -1) state.documents[idx] = { ...state.documents[idx], ...action.payload };
        if (state.currentDocument?._id === action.payload._id) {
          state.currentDocument = { ...state.currentDocument, ...action.payload };
        }
      })
      .addCase(updateDocument.rejected, (state) => { state.saveStatus = 'error'; })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(d => d._id !== action.payload.id);
        if (state.currentDocument?._id === action.payload.id) state.currentDocument = null;
      })
      .addCase(restoreDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(d => d._id !== action.payload._id);
      });
  },
});

export const { setCurrentDocument, clearCurrentDocument, setSaveStatus, setSearchQuery, updateDocumentLocally } = documentSlice.actions;
export default documentSlice.reducer;
