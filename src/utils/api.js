import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor — attach token ──────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor — handle token refresh & errors ───────────────────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
          })
          .catch((err) => Promise.reject(err));
      }

      original._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        isRefreshing = false;
        clearAuth();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${API_BASE}/auth/refresh`, {
          refresh_token: refreshToken,
        });
        const { accessToken, refreshToken: newRefresh } = data.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefresh);
        api.defaults.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        clearAuth();
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    const message = error.response?.data?.message || 'Something went wrong';
    if (error.response?.status !== 401) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

const clearAuth = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', { ...data, device_id: getDeviceId() }),
  logout: () => api.post('/auth/logout', { device_id: getDeviceId() }),
  me: () => api.get('/auth/me'),
  setPin: (data) => api.post('/auth/set-pin', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  submitKYC: (data) => api.post('/auth/kyc', data),
  requestOTP: (purpose) => api.post('/auth/request-otp', { purpose }),
};

// ── Wallet ───────────────────────────────────────────────────────────────────
export const walletAPI = {
  balance: () => api.get('/wallet/balance'),
  initDeposit: (amount, callback_url) => api.post('/wallet/deposit/initialize', { amount, callback_url }),
  createVirtualAccount: () => api.post('/wallet/virtual-account'),
  withdraw: (data) => api.post('/wallet/withdraw', data),
  banks: () => api.get('/wallet/banks'),
  verifyAccount: (account_number, bank_code) =>
    api.get('/wallet/verify-account', { params: { account_number, bank_code } }),
};

// ── Transactions ──────────────────────────────────────────────────────────────
export const txAPI = {
  transfer: (data) => api.post('/transactions/transfer', data),
  history: (params) => api.get('/transactions', { params }),
  single: (ref) => api.get(`/transactions/${ref}`),
  summary: (period) => api.get('/transactions/summary', { params: { period } }),
};

// ── Savings ───────────────────────────────────────────────────────────────────
export const savingsAPI = {
  plans: () => api.get('/savings/plans'),
  list: (params) => api.get('/savings', { params }),
  single: (id) => api.get(`/savings/${id}`),
  create: (data) => api.post('/savings', data),
  topup: (id, data) => api.post(`/savings/${id}/topup`, data),
  withdraw: (id, data) => api.post(`/savings/${id}/withdraw`, data),
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const getDeviceId = () => {
  let id = localStorage.getItem('deviceId');
  if (!id) {
    id = `web-${Math.random().toString(36).substr(2, 12)}`;
    localStorage.setItem('deviceId', id);
  }
  return id;
};

export const formatNaira = (kobo) => {
  const naira = (kobo / 100);
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(naira);
};

export const formatNairaCompact = (kobo) => {
  const naira = kobo / 100;
  if (naira >= 1_000_000) return `₦${(naira / 1_000_000).toFixed(1)}M`;
  if (naira >= 1_000) return `₦${(naira / 1_000).toFixed(1)}K`;
  return formatNaira(kobo);
};

export const clearAuth = clearAuth;
export default api;
