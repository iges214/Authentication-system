import axios from "axios";
import tokenUtils from "../utils/tokenutils";

const API_URL = "http://localhost:7039/api"; // Change to your API URL

class AuthService {
  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Add request interceptor to add token
    this.api.interceptors.request.use(
      (config) => {
        const token = tokenUtils.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Add response interceptor for token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = tokenUtils.getRefreshToken();
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              if (response.isSuccess) {
                tokenUtils.setToken(response.token);
                tokenUtils.setRefreshToken(response.refreshToken);
                originalRequest.headers.Authorization = `Bearer ${response.token}`;
                return this.api(originalRequest);
              }
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            this.logout();
          }
        }
        return Promise.reject(error);
      },
    );
  }

  async login(username, password) {
    // try {
    const response = await this.api.post("/Auth/login", { username, password });
    if (response.data.isSuccess) {
      tokenUtils.setToken(response.data.token);
      tokenUtils.setRefreshToken(response.data.refreshToken);
      tokenUtils.setUserData({
        username: response.data.username,
        email: response.data.email,
        role: response.data.role,
      });
    }

    return response.data;
    // }
    // catch (error) {
    //     throw error;
    // }
  }

  async register(userData) {
    // try {
    const response = await this.api.post("/Auth/register", userData);
    if (response.data.isSuccess) {
      tokenUtils.setToken(response.data.token);
      tokenUtils.setRefreshToken(response.data.refreshToken);
      tokenUtils.setUserData({
        username: response.data.username,
        email: response.data.email,
        role: response.data.role,
      });
    }
    return response.data;
    //     }
    //     catch (error) {
    //         throw error;
    //     }
  }

  async refreshToken(refreshToken) {
    // try {
    const response = await this.api.post("/Auth/refresh-token", {
      refreshToken,
    });
    return response.data;
    // } catch (error) {
    //     throw error;
    // }
  }

  async logout() {
    try {
      await this.api.post("/Auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      tokenUtils.clearTokens();
    }
  }

  getCurrentUser() {
    return tokenUtils.getUserData();
  }

  isAuthenticated() {
    return !!tokenUtils.getToken() && !tokenUtils.isTokenExpired();
  }

  // Protected API calls
  async getUserProfile() {
    const response = await this.api.get("/Auth/profile");
    return response.data;
  }

  async getUserDashboard() {
    const response = await this.api.get("/User/dashboard");
    return response.data;
  }

  async getAdminDashboard() {
    const response = await this.api.get("/Admin/dashboard");
    return response.data;
  }

  async getAllUsers() {
    const response = await this.api.get("/Admin/users");
    return response.data;
  }
}

export default new AuthService();
