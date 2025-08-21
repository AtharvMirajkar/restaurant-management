import { createAsyncThunk } from '@reduxjs/toolkit';

interface RegisterData {
  restaurantName: string;
  ownerName: string;
  email: string;
  password: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  phone: string;
  cuisine: string[];
}

interface LoginData {
  email: string;
  password: string;
}

export const registerRestaurant = createAsyncThunk(
  'auth/register',
  async (data: RegisterData, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        return rejectWithValue(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const loginRestaurant = createAsyncThunk(
  'auth/login',
  async (data: LoginData, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        return rejectWithValue(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
); 