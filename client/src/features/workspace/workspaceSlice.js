import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { workspaceService } from '../../services/services';

export const fetchWorkspaces = createAsyncThunk('workspace/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await workspaceService.getWorkspaces();
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch workspaces');
  }
});

export const updateWorkspace = createAsyncThunk('workspace/update', async ({ id, ...data }, { rejectWithValue }) => {
  try {
    const res = await workspaceService.updateWorkspace(id, data);
    return res.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update');
  }
});

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState: {
    workspaces: [],
    currentWorkspace: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentWorkspace: (state, action) => { state.currentWorkspace = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkspaces.pending, (state) => { state.loading = true; })
      .addCase(fetchWorkspaces.fulfilled, (state, action) => {
        state.loading = false;
        state.workspaces = action.payload;
        if (!state.currentWorkspace && action.payload.length > 0) {
          state.currentWorkspace = action.payload[0];
        }
      })
      .addCase(fetchWorkspaces.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateWorkspace.fulfilled, (state, action) => {
        const idx = state.workspaces.findIndex(w => w._id === action.payload._id);
        if (idx !== -1) state.workspaces[idx] = action.payload;
        if (state.currentWorkspace?._id === action.payload._id) state.currentWorkspace = action.payload;
      });
  },
});

export const { setCurrentWorkspace } = workspaceSlice.actions;
export default workspaceSlice.reducer;
