import { createSlice } from "@reduxjs/toolkit";

const stored = localStorage.getItem("user");
const initialUser = stored ? JSON.parse(stored) : null;

const authSlice = createSlice({
  name: "auth",
  initialState: { user: initialUser },
  reducers: {

    setCredentials: (state, action) => {
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload));
    },

    logout: (state) => {
      state.user = null;
      localStorage.removeItem("user");
    },

    updateUserName: (state, action) => {
      if (state.user) {
        state.user.name = action.payload;
        localStorage.setItem("user", JSON.stringify(state.user));
      }
    },
  },
});

export const { setCredentials, logout, updateUserName } = authSlice.actions;

export const selectUser      = (state) => state.auth.user;
export const selectIsLoggedIn = (state) => !!state.auth.user;

export default authSlice.reducer;
