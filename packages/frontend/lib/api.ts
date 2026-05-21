import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const endpoints = {
  auth: {
    register: (data: any) => api.post("/auth/register", data),
    login: (data: any) => api.post("/auth/login", data),
    refresh: (token: string) => api.post("/auth/refresh", { refreshToken: token }),
    me: () => api.get("/auth/me"),
    forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
    resetPassword: (token: string, password: string) => api.post("/auth/reset-password", { token, password }),
    verifyEmail: (token: string) => api.post("/auth/verify-email", { token }),
    verifyPhone: (otp: string) => api.post("/auth/verify-phone", { otp }),
    logout: () => api.post("/auth/logout"),
    updateProfile: (data: any) => api.put("/auth/profile", data),
  },
  users: {
    me: () => api.get("/users/me"),
    update: (data: any) => api.put("/users/me", data),
    bank: (data: any) => api.put("/users/me/bank", data),
    addEwallet: (data: any) => api.post("/users/me/ewallet", data),
    removeEwallet: (id: string) => api.delete(`/users/me/ewallet/${id}`),
    leaderboard: () => api.get("/users/leaderboard"),
    search: (q: string) => api.get("/users/search", { params: { q } }),
  },
  matrix: {
    me: () => api.get("/matrix/me"),
    tree: (userId: string, depth?: number) => api.get(`/matrix/tree/${userId}`, { params: { depth } }),
    downline: (page?: number, limit?: number) => api.get("/matrix/downline", { params: { page, limit } }),
    stats: () => api.get("/matrix/stats"),
    lineage: (userId: string) => api.get(`/matrix/lineage/${userId}`),
  },
  wallet: {
    get: () => api.get("/wallet"),
    history: (page?: number, limit?: number) => api.get("/wallet/history", { params: { page, limit } }),
    stats: () => api.get("/wallet/stats"),
    approveCommissions: (ids: string[]) => api.post("/wallet/approve-commissions", { ids }),
  },
  commissions: {
    list: (params?: any) => api.get("/commissions", { params }),
    summary: () => api.get("/commissions/summary"),
    simulation: () => api.get("/commissions/simulation"),
    ledger: (page?: number, limit?: number) => api.get("/commissions/ledger", { params: { page, limit } }),
    calculate: (userId: string) => api.post(`/commissions/calculate/${userId}`),
  },
  payments: {
    topup: (data: any) => api.post("/payments/topup", data),
    uploadReceipt: (data: FormData) => api.post("/payments/upload-receipt", data, { headers: { "Content-Type": "multipart/form-data" } }),
    list: () => api.get("/payments"),
    all: (params?: any) => api.get("/payments/all", { params }),
    approve: (id: string) => api.put(`/payments/${id}/approve`),
    reject: (id: string, reason: string) => api.put(`/payments/${id}/reject`, { reason }),
  },
  withdrawals: {
    create: (data: any) => api.post("/withdrawals", data),
    mine: () => api.get("/withdrawals"),
    all: (params?: any) => api.get("/withdrawals/all", { params }),
    approve: (id: string) => api.put(`/withdrawals/${id}/approve`),
    reject: (id: string, reason: string) => api.put(`/withdrawals/${id}/reject`, { reason }),
    pay: (id: string) => api.put(`/withdrawals/${id}/pay`),
  },
  qr: {
    get: () => api.get("/qr"),
    update: (data: any) => api.put("/qr", data),
    uploadImage: (data: FormData) => api.post("/qr/qr-image", data, { headers: { "Content-Type": "multipart/form-data" } }),
    public: (username: string) => api.get(`/qr/public/${username}`),
  },
  poster: {
    templates: () => api.get("/poster/templates"),
    generate: (data: any) => api.post("/poster/generate", data),
  },
  admin: {
    dashboard: () => api.get("/admin/dashboard"),
    users: (params?: any) => api.get("/admin/users", { params }),
    userDetail: (id: string) => api.get(`/admin/users/${id}`),
    updateStatus: (id: string, status: string) => api.put(`/admin/users/${id}/status`, { status }),
    updateRank: (id: string, rank: string) => api.put(`/admin/users/${id}/rank`, { rank }),
    matrix: (userId: string) => api.get(`/admin/matrix/${userId}`),
    commissions: (params?: any) => api.get("/admin/commissions", { params }),
    commissionConfig: () => api.get("/admin/commissions/config"),
    updateCommissionConfig: (data: any) => api.put("/admin/commissions/config", data),
    activityLogs: (params?: any) => api.get("/admin/activity-logs", { params }),
    createAnnouncement: (data: any) => api.post("/admin/announcements", data),
    announcements: () => api.get("/admin/announcements"),
    updateAnnouncement: (id: string, data: any) => api.put(`/admin/announcements/${id}`, data),
    deleteAnnouncement: (id: string) => api.delete(`/admin/announcements/${id}`),
    revenueReport: (params?: any) => api.get("/admin/reports/revenue", { params }),
    userGrowthReport: (params?: any) => api.get("/admin/reports/users", { params }),
  },
};
