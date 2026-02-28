import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { setUser } from './userSlice';

export const refreshUserData = createAsyncThunk(
  'user/refreshUserData',
  async (_, { getState, dispatch }) => {
    const state = getState();
    const email = state.user?.user?.email;

    const token = state.user?.token;

    if (!email || !token) throw new Error('Missing email or token');

    const response = await axios.get('/api/user/details', {
      headers: { Authorization: `Bearer ${email}` },
    });

    const { user, totalTrainingsCompleted, requiredTrainings, walletBalance } =
      response.data;

    dispatch(
      setUser({
        token,
        user,
        totalTrainingsCompleted,
        requiredTrainings,
        walletBalance,
      })
    );

    return response.data;
  }
);
