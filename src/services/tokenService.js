// ==========================================
// FINOVA TOKEN SERVICE
// ==========================================

const TOKEN_KEY = "finova_token";
const USER_KEY = "finova_user";

// ==========================================
// GET TOKEN
// Checks BOTH localStorage and sessionStorage
// ==========================================

export const getToken = () => {
  return (
    localStorage.getItem(TOKEN_KEY) ||
    sessionStorage.getItem(TOKEN_KEY) ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    null
  );
};

// ==========================================
// SAVE TOKEN
// ==========================================

export const saveToken = (token, rememberMe = false) => {
  if (!token) return;

  // Remove old tokens first
  clearToken();

  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem("token", token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem("token", token);
  }
};

// ==========================================
// GET USER
// ==========================================

export const getStoredUser = () => {
  const user =
    localStorage.getItem(USER_KEY) ||
    sessionStorage.getItem(USER_KEY) ||
    localStorage.getItem("user") ||
    sessionStorage.getItem("user");

  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch (error) {
    console.error("Invalid stored user:", error);
    return null;
  }
};

// ==========================================
// SAVE USER
// ==========================================

export const saveUser = (user, rememberMe = false) => {
  if (!user) return;

  const userData = JSON.stringify(user);

  if (rememberMe) {
    localStorage.setItem(USER_KEY, userData);
    localStorage.setItem("user", userData);
  } else {
    sessionStorage.setItem(USER_KEY, userData);
    sessionStorage.setItem("user", userData);
  }
};

// ==========================================
// CLEAR TOKEN + USER
// ==========================================

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("token");

  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem("token");
};

export const clearAuth = () => {
  clearToken();

  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("user");

  sessionStorage.removeItem(USER_KEY);
  sessionStorage.removeItem("user");

  localStorage.removeItem("profileCompleted");
  sessionStorage.removeItem("profileCompleted");
};