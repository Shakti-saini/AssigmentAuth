"use client";

const TOKEN_KEY = "ai_chat_token";

export class AuthService {
  static setToken(token: string) {
    if (typeof window !== "undefined") {
      localStorage.setItem(TOKEN_KEY, token);
    }
  }

  static getToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem(TOKEN_KEY);
    }
    return null;
  }

  static removeToken() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  static parseToken(token: string) {
    try {
      const base64 = token.split(".")[1];
      const decoded = JSON.parse(atob(base64));
      return decoded;
    } catch {
      return null;
    }
  }

  static getCurrentUser() {
    const token = this.getToken();
    if (!token) return null;
    return this.parseToken(token);
  }

  static isLoggedIn(): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    // Check token expiry
    const now = Math.floor(Date.now() / 1000);
    return user.exp > now;
  }

  static logout() {
    this.removeToken();
  }
}

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
