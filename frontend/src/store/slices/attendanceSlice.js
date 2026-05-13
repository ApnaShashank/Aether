import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/config';

export const punchIn = createAsyncThunk(
  'attendance/punchIn',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post('/attendance/punch-in', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

export const punchOut = createAsyncThunk(
  'attendance/punchOut',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post('/attendance/punch-out', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

export const fetchAttendance = createAsyncThunk(
  'attendance/fetch',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/attendance/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: [],
    currentSession: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(punchIn.pending, (state) => {
        state.loading = true;
      })
      .addCase(punchIn.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
        state.records.unshift(action.payload);
      })
      .addCase(punchIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(punchOut.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = null;
        const index = state.records.findIndex(r => r._id === action.payload._id);
        if (index !== -1) state.records[index] = action.payload;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.records = action.payload;
        // Check if there's an active session (today's punch in without punch out)
        const today = new Date().toISOString().split('T')[0];
        const active = action.payload.find(r => r.createdAt.startsWith(today) && !r.punchOut?.time);
        state.currentSession = active || null;
      });
  },
});

export default attendanceSlice.reducer;
