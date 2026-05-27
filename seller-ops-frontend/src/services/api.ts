import axios from 'axios';

const frontendApiHost = import.meta.env.VITE_API_URL?.toString().replace(/\/$/, '') ?? '';
const API_BASE = frontendApiHost ? `${frontendApiHost}/api` : '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15s timeout to avoid requests hanging indefinitely
});

api.interceptors.request.use((config) => {
  // attach a timestamp for easier debugging of long/pending requests
  (config as any).metadata = { startTime: new Date().getTime() };
  console.log('[API REQUEST]', config.method?.toUpperCase(), config.baseURL + config.url, config.params || '', config.data || '');
  return config;
});

api.interceptors.response.use(
  (response) => {
    const metadata = (response.config as any).metadata || {};
    const duration = metadata.startTime ? new Date().getTime() - metadata.startTime : undefined;
    console.log(
      '[API RESPONSE]',
      response.config.method?.toUpperCase(),
      response.config.url,
      response.status,
      response.data && typeof response.data === 'object' ? Object.keys(response.data).length : response.data,
      duration ? `${duration}ms` : '',
    );

    const normalizedData = (() => {
      const resData = response.data;
      if (
        resData &&
        typeof resData === 'object' &&
        'data' in resData &&
        Object.keys(resData).length > 1
      ) {
        return (resData as any).data;
      }
      return resData;
    })();

    return { ...response, data: normalizedData };
  },
  (error) => {
    if (error.config) {
      const metadata = (error.config as any).metadata || {};
      const duration = metadata.startTime ? new Date().getTime() - metadata.startTime : undefined;
      if (error.code === 'ECONNABORTED') {
        console.error('[API ERROR] Timeout', error.config.method?.toUpperCase(), error.config.url, duration ? `${duration}ms` : '');
      } else if (error.response) {
        console.error('[API ERROR] Response', error.config.method?.toUpperCase(), error.config.url, error.response.status, error.response.data, duration ? `${duration}ms` : '');
      } else {
        console.error('[API ERROR] Network', error.message, error.config.url || 'unknown url', duration ? `${duration}ms` : '');
      }
    } else {
      console.error('[API ERROR]', error.message || error);
    }
    return Promise.reject(error);
  },
);

// Data transformation helpers
const transformOrder = (order: any) => ({
  id: order.id,
  amazonOrderId: order.amazonOrderId || order.id,
  status: order.status,
  purchaseDate: order.purchaseDate || order.orderDate,
  totalAmount: order.totalAmount || order.total,
  buyerName: order.buyerName,
  buyerEmail: order.buyerEmail,
});

const transformProduct = (product: any) => ({
  id: product.id,
  asin: product.asin,
  sku: product.sku || product.asin,
  title: product.title,
  price: product.price,
  currentStock: product.currentStock || product.stock,
  category: product.category,
  rating: product.rating,
  reviewCount: product.reviewCount,
});

// Seller data endpoints
export const sellerAPI = {
  // Orders
  getOrders: (accountId: string) => 
    api.get(`/accounts/${accountId}/orders`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformOrder) : res.data,
    })),
  getOrderDetails: (accountId: string, orderId: string) =>
    api.get(`/accounts/${accountId}/orders/${orderId}`).then((res) => ({
      ...res,
      data: transformOrder(res.data),
    })),
  getRecentOrders: (accountId: string, days: number) =>
    api.get(`/accounts/${accountId}/orders/recent/${days}`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformOrder) : res.data,
    })),
  searchOrders: (accountId: string, query: string) =>
    api.get(`/accounts/${accountId}/orders/search/${query}`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformOrder) : res.data,
    })),

  // Products
  getProducts: (accountId: string) =>
    api.get(`/accounts/${accountId}/products`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformProduct) : res.data,
    })),
  getProductDetails: (accountId: string, asin: string) =>
    api.get(`/accounts/${accountId}/products/${asin}`).then((res) => ({
      ...res,
      data: transformProduct(res.data),
    })),
  getTopProducts: (accountId: string, limit: number = 10) =>
    api.get(`/accounts/${accountId}/products/top/${limit}`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformProduct) : res.data,
    })),
  getLowStockProducts: (accountId: string, threshold: number = 10) =>
    api.get(`/accounts/${accountId}/products/low-stock/${threshold}`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformProduct) : res.data,
    })),
  getProductStats: (accountId: string) =>
    api.get(`/accounts/${accountId}/products/stats`),
  searchProducts: (accountId: string, query: string) =>
    api.get(`/accounts/${accountId}/products/search/${query}`).then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? res.data.map(transformProduct) : res.data,
    })),

  // Analytics
  getDashboard: (accountId: string) =>
    api.get(`/accounts/${accountId}/dashboard`),
  getSalesChart: (accountId: string, days: number = 30) =>
    api.get(`/accounts/${accountId}/analytics/sales`, { params: { days } }),
  getOrderMetrics: (accountId: string) =>
    api.get(`/accounts/${accountId}/analytics/orders`),
  getTopAnalyticsProducts: (accountId: string, limit: number = 10) =>
    api.get(`/accounts/${accountId}/analytics/top-products`, { params: { limit } }),
  getAnalyticsByRange: (accountId: string, startDate: Date, endDate: Date) =>
    api.get(`/accounts/${accountId}/analytics/range`, {
      params: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    }),

  // Sync
  syncAccount: (accountId: string) =>
    api.post(`/amazon/sync/${accountId}`),
};

// Auth endpoints
export const authAPI = {
  connectAmazon: () => `/api/auth/amazon/connect`,
  registerAccount: (data: {
    userId: string;
    refreshToken: string;
    sellerId: string;
    marketplaceId: string;
  }) =>
    api.post(`/auth/register-account`, data),
  getUserWithAccounts: (userId: string) =>
    api.get(`/auth/user/${userId}`),
};
