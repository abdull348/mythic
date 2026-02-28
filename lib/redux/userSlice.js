import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  token: null,
  user: null,
  totalTrainingsCompleted: 0,
  requiredTrainings: 0,
  walletBalance: 0,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action) {
      const {
        token,
        user,
        totalTrainingsCompleted = 0,
        requiredTrainings = 0,
        walletBalance = 0,
      } = action.payload;

      state.token = token;
      state.user = user;
      state.totalTrainingsCompleted = totalTrainingsCompleted;
      state.requiredTrainings = requiredTrainings;
      state.walletBalance = walletBalance;
    },

    logout(state) {
      state.token = null;
      state.user = null;
      state.totalTrainingsCompleted = 0;
      state.requiredTrainings = 0;
      state.walletBalance = 0;
    },

    updateTrainings(state, action) {
      state.totalTrainingsCompleted = action.payload.total;
      state.requiredTrainings = action.payload.required;
    },

    updateWalletBalance(state, action) {
      state.walletBalance = action.payload;
    },
  },
});

export const { setUser, logout, updateTrainings, updateWalletBalance } =
  userSlice.actions;

export default userSlice.reducer;
