import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define a type for the slice state
interface AuthState {
  accessToken: string;
  refreshToken: string;
  user: object;
  isAuthenticated: boolean;
  loading: boolean;
}

// Define the initial state
const initialState: AuthState = {
  accessToken: '',
  refreshToken: '',
  user: {},
  isAuthenticated: false,
  loading: true,
};

// Helper functions for AsyncStorage
const getStoredItem = async (key: string): Promise<string> => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value || '';
  } catch (error) {
    console.error(`Error getting ${key} from storage:`, error);
    return '';
  }
};

// Initialize state from AsyncStorage
export const initializeAuthState = async (): Promise<AuthState> => {
  try {
    const [accessToken, refreshToken, userString, isAuthenticated] =
      await Promise.all([
        getStoredItem('accessToken'),
        getStoredItem('refreshToken'),
        getStoredItem('user'),
        getStoredItem('isAuthenticated'),
      ]);

    return {
      accessToken,
      refreshToken,
      user: userString ? JSON.parse(userString) : {},
      isAuthenticated: isAuthenticated === 'true',
      loading: false,
    };
  } catch (error) {
    console.error('Error initializing auth state:', error);
    return { ...initialState, loading: false };
  }
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setTokens: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken: string;
        user: object;
      }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.loading = false;

      // Store in AsyncStorage
      AsyncStorage.multiSet([
        ['accessToken', action.payload.accessToken],
        ['refreshToken', action.payload.refreshToken || ''],
        ['user', JSON.stringify(action.payload.user)],
        ['isAuthenticated', 'true'],
      ]).catch(error => {
        console.error('Error storing tokens:', error);
      });
    },
    resetTokens: state => {
      state.accessToken = '';
      state.refreshToken = '';
      state.user = {};
      state.isAuthenticated = false;
      state.loading = false;

      // Remove from AsyncStorage
      AsyncStorage.multiRemove([
        'accessToken',
        'refreshToken',
        'user',
        'isAuthenticated',
      ]).catch(error => {
        console.error('Error removing tokens:', error);
      });
    },
    updateUser: (state, action: PayloadAction<{ user: object }>) => {
      state.user = action.payload.user;

      // Update user in AsyncStorage
      AsyncStorage.setItem('user', JSON.stringify(action.payload.user)).catch(
        error => {
          console.error('Error updating user:', error);
        },
      );
    },
  },
});

export const { setLoading, setTokens, resetTokens, updateUser } =
  authSlice.actions;
export default authSlice.reducer;
