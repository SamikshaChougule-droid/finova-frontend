import axios from "axios";
import {
  getToken,
  saveToken,
  saveUser,
  clearAuth,
} from "./tokenService";

// ==========================================
// API BASE URL
// ==========================================

const API_URL = "http://localhost:5000/api";

// ==========================================
// AXIOS INSTANCE
// ==========================================

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// ==========================================
// REQUEST INTERCEPTOR
// Automatically sends JWT token
// ==========================================

api.interceptors.request.use(
  (config) => {
    const token = getToken();

    console.log(
      "AUTH REQUEST:",
      config.method?.toUpperCase(),
      config.url
    );

    console.log(
      "TOKEN FOUND:",
      !!token
    );

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==========================================
// RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    if (error.response?.status === 401) {
      console.error(
        "401 UNAUTHORIZED:",
        error.response?.data
      );

      // Don't immediately clear everything during
      // register/login requests.
      const requestURL = error.config?.url || "";

      if (
        !requestURL.includes("/auth/login") &&
        !requestURL.includes("/auth/register")
      ) {
        clearAuth();
      }
    }

    return Promise.reject(error);
  }
);

// ==========================================
// REGISTER
// ==========================================

export const registerUser = async (userData) => {
  try {
    const response = await api.post(
      "/auth/register",
      userData
    );

    const data = response.data;

    console.log("REGISTER RESPONSE:", data);

    // If backend returns token immediately
    if (data?.token) {
      saveToken(data.token, true);
    }

    if (data?.user) {
      saveUser(data.user, true);
    }

    return data;
  } catch (error) {
    console.error(
      "registerUser error:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// ==========================================
// LOGIN
// ==========================================

export const loginUser = async (
  credentials,
  rememberMe = false
) => {
  try {
    const response = await api.post(
      "/auth/login",
      credentials
    );

    const data = response.data;

    console.log("LOGIN API RESPONSE:", data);

    if (!data?.token) {
      throw new Error(
        "Login succeeded but server did not return a token."
      );
    }

    // Save token according to Remember Me
    saveToken(
      data.token,
      rememberMe
    );

    // Save user
    if (data.user) {
      saveUser(
        data.user,
        rememberMe
      );
    }

    console.log(
      "TOKEN SAVED:",
      !!getToken()
    );

    return data;
  } catch (error) {
    console.error(
      "loginUser error:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// ==========================================
// CURRENT USER
// ==========================================

export const getCurrentUser = async () => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "No authentication token found.",
      };
    }

    const response = await api.get(
      "/auth/me"
    );

    return response.data;
  } catch (error) {
    console.error(
      "getCurrentUser error:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// ==========================================
// LOGOUT
// ==========================================

export const logoutUser = async () => {
  try {
    const token = getToken();

    if (token) {
      try {
        await api.post("/auth/logout");
      } catch (error) {
        console.warn(
          "Logout API failed:",
          error.response?.data || error.message
        );
      }
    }
  } finally {
    clearAuth();
  }

  return {
    success: true,
  };
};

// ==========================================
// EXPORT API
// ==========================================

export default api;