import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import staffReducer from './features/staffSlice';
import menuReducer from './features/menuSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    staff: staffReducer,
    menu: menuReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;