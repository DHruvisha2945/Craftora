import api from "./api";

// CUSTOMER ORDERS
export const createOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get("/orders/my-orders");
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const cancelMyOrder = async (id, reason) => {
  const response = await api.patch(`/orders/${id}/cancel`, { reason });
  return response.data;
};

// ARTISAN ORDERS & DASHBOARD STATS
export const getArtisanStats = async () => {
  const response = await api.get("/artisan/orders/stats");
  return response.data;
};

export const getArtisanOrders = async () => {
  const response = await api.get("/artisan/orders/my-orders");
  return response.data;
};

export const getArtisanOrderById = async (id) => {
  const response = await api.get(`/artisan/orders/${id}`);
  return response.data;
};

export const updateArtisanOrderStatus = async (id, status, reason = "") => {
  const response = await api.patch(`/artisan/orders/${id}/status`, {
    status,
    reason,
  });
  return response.data;
};

// ADMIN ORDERS
export const getAllOrders = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  );
  const response = await api.get("/admin/orders", { params: cleanParams });
  return response.data;
};

export const getAdminOrderById = async (id) => {
  const response = await api.get(`/admin/orders/${id}`);
  return response.data;
};

export const updateAdminOrderStatus = async (id, status, reason = "") => {
  const response = await api.patch(`/admin/orders/${id}/status`, {
    status,
    reason,
  });
  return response.data;
};

export const updateAdminPaymentStatus = async (id, paymentStatus) => {
  const response = await api.patch(`/admin/orders/${id}/payment`, {
    paymentStatus,
  });
  return response.data;
};
