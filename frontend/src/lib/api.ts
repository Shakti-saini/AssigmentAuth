import axios from "axios";
import { AuthService, BACKEND_URL } from "./auth";

const api = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = AuthService.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      AuthService.logout();
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export class ApiService {
  static async getMe() {
    const { data } = await api.get("/auth/me");
    return data.user;
  }

  static async getMessages() {
    const { data } = await api.get("/api/chat/messages");
    return data.messages;
  }

  static async createPaymentOrder() {
    const { data } = await api.post("/api/payment/create-order");
    return data;
  }

  static async verifyPayment(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    const { data } = await api.post("/api/payment/verify", payload);
    return data;
  }

  static async suggestReply(lastMessage: string) {
    const { data } = await api.post("/api/ai/suggest-reply", { lastMessage });
    return data.suggestions;
  }

  static async summarizeChat() {
    const { data } = await api.get("/api/ai/summarize");
    return data.summary;
  }
}

export default api;
