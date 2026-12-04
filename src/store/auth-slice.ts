import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type StoreUser = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  provider: string;
  role: "ADMIN" | "CUSTOMER";
  createdAt?: string;
};

type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "anonymous"
  | "error";

type AuthState = {
  accessToken: string | null;
  user: StoreUser | null;
  status: AuthStatus;
  error: string | null;
  navigationPending: boolean;
};

const initialState: AuthState = {
  accessToken: null,
  user: null,
  status: "idle",
  error: null,
  navigationPending: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    startAuthBootstrap(state) {
      state.status = "loading";
      state.error = null;
    },
    setSession(
      state,
      action: PayloadAction<{ accessToken: string; user: StoreUser }>,
    ) {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.status = "authenticated";
      state.error = null;
      state.navigationPending = false;
    },
    setAnonymous(state) {
      state.accessToken = null;
      state.user = null;
      state.status = "anonymous";
      state.error = null;
      state.navigationPending = false;
    },
    setAuthError(state, action: PayloadAction<string>) {
      state.accessToken = null;
      state.user = null;
      state.status = "error";
      state.error = action.payload;
      state.navigationPending = false;
    },
    clearSession(state) {
      state.accessToken = null;
      state.user = null;
      state.status = "anonymous";
      state.error = null;
      state.navigationPending = false;
    },
    startRouteTransition(state) {
      state.navigationPending = true;
    },
    finishRouteTransition(state) {
      state.navigationPending = false;
    },
  },
});

export const {
  clearSession,
  finishRouteTransition,
  setAnonymous,
  setAuthError,
  setSession,
  startRouteTransition,
  startAuthBootstrap,
} = authSlice.actions;
export default authSlice.reducer;
