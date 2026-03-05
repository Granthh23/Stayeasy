import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import axios from 'axios';

// Create axios instance with hardcoded backend URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Auth context
const AuthContext = createContext();

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  loading: true,
  error: null,
};

// Action types
const AUTH_SUCCESS = 'AUTH_SUCCESS';
const AUTH_FAILURE = 'AUTH_FAILURE';
const LOGOUT = 'LOGOUT';
const SET_LOADING = 'SET_LOADING';
const CLEAR_ERROR = 'CLEAR_ERROR';

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        loading: false,
        error: null,
      };
    case AUTH_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: action.payload,
      };
    case LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        loading: false,
        error: null,
      };
    case SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    case CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

// Auth provider
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set auth token in axios headers
  useEffect(() => {
    if (state.token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
      localStorage.setItem('token', state.token);
    } else {
      delete api.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [state.token]);

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      if (state.token) {
        try {
          const response = await api.get('/auth/me');
          dispatch({
            type: AUTH_SUCCESS,
            payload: {
              user: response.data.user,
              token: state.token,
            },
          });
        } catch (error) {
          dispatch({ type: LOGOUT });
        }
      } else {
        dispatch({ type: SET_LOADING, payload: false });
      }
    };

    checkAuth();
  }, []);

  // Register user
  const register = useCallback(async (userData) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });
      const response = await api.post('/auth/register', userData);
      dispatch({
        type: AUTH_SUCCESS,
        payload: response.data,
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      dispatch({ type: AUTH_FAILURE, payload: message });
      throw error;
    }
  }, []);

  // Login user
  const login = useCallback(async (credentials) => {
    try {
      console.log('AuthContext: Starting login with:', credentials.email);
      dispatch({ type: SET_LOADING, payload: true });
      const response = await api.post('/auth/login', credentials);
      console.log('AuthContext: Login response:', response.data);
      dispatch({
        type: AUTH_SUCCESS,
        payload: response.data,
      });
      return response.data;
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      const message = error.response?.data?.message || 'Login failed';
      dispatch({ type: AUTH_FAILURE, payload: message });
      throw error;
    }
  }, []);

  // Logout user
  const logout = useCallback(() => {
    dispatch({ type: LOGOUT });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: CLEAR_ERROR });
  }, []);

  const value = {
    ...state,
    register,
    login,
    logout,
    clearError,
    api,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
