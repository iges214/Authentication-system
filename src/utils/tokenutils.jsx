class TokenUtils {
  setToken(token) {
    localStorage.setItem("access_token", token);
  }

  getToken() {
    return localStorage.getItem("access_token");
  }

  setRefreshToken(refreshToken) {
    localStorage.setItem("refresh_token", refreshToken);
  }

  getRefreshToken() {
    return localStorage.getItem("refresh_token");
  }

  setUserData(userData) {
    localStorage.setItem("user_data", JSON.stringify(userData));
  }

  getUserData() {
    const userData = localStorage.getItem("user_data");
    return userData ? JSON.parse(userData) : null;
  }

  clearTokens() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_data");
  }

  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.exp < Date.now() / 1000;
    } catch (error) {
      return true;
    }
  }
}

export default new TokenUtils();
