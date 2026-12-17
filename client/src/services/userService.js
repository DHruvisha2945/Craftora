import api from "./api";

// USER PROFILE
export const getProfile = async () => {
  const response = await api.get("/users/profile");
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.patch("/users/profile", profileData);
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.patch("/users/change-password", passwordData);
  return response.data;
};

// ADDRESSES
export const getMyAddresses = async () => {
  const response = await api.get("/addresses");
  return response.data;
};

export const addAddress = async (addressData) => {
  const response = await api.post("/addresses", addressData);
  return response.data;
};

export const updateAddress = async (id, addressData) => {
  const response = await api.patch(`/addresses/${id}`, addressData);
  return response.data;
};

export const setDefaultAddress = async (id) => {
  const response = await api.patch(`/addresses/${id}/default`);
  return response.data;
};

export const deleteAddress = async (id) => {
  const response = await api.delete(`/addresses/${id}`);
  return response.data;
};

// ARTISAN SHOP PROFILE
export const getMyShopProfile = async () => {
  const response = await api.get("/artisan-profile/my-shop");
  return response.data;
};

export const saveMyShopProfile = async (shopData) => {
  const response = await api.put("/artisan-profile/my-shop", shopData);
  return response.data;
};

// PUBLIC ARTISAN SHOPS
export const getPublicShops = async () => {
  const response = await api.get("/public/shops");
  return response.data;
};

export const getPublicShopDetails = async (id) => {
  const response = await api.get(`/public/shops/${id}`);
  return response.data;
};

// NOTIFICATIONS
export const getNotifications = async (params = {}) => {
  const response = await api.get("/notifications", { params });
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.patch("/notifications/read-all");
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

// ADMIN ENDPOINTS
export const getAdminOverview = async () => {
  const response = await api.get("/admin/overview");
  return response.data;
};

export const getAdminCustomers = async (search = "") => {
  const response = await api.get("/admin/customers", {
    params: search ? { search } : {},
  });
  return response.data;
};

export const getAdminArtisans = async (status = "") => {
  const response = await api.get("/admin/artisans", {
    params: status ? { status } : {},
  });
  return response.data;
};

export const getPendingArtisans = async () => {
  const response = await api.get("/admin/artisans/pending");
  return response.data;
};

export const updateArtisanStatus = async (id, status) => {
  const response = await api.patch(`/admin/artisans/${id}/status`, { status });
  return response.data;
};

export const getAdminProducts = async () => {
  const response = await api.get("/admin/products");
  return response.data;
};

export const updateAdminProductStatus = async (id, isActive) => {
  const response = await api.patch(`/admin/products/${id}/status`, { isActive });
  return response.data;
};

export const getAdminShops = async () => {
  const response = await api.get("/admin/shops");
  return response.data;
};

export const updateAdminShopPublish = async (id, isPublished) => {
  const response = await api.patch(`/admin/shops/${id}/publish`, {
    isPublished,
  });
  return response.data;
};

export const getAdminAuditLogs = async (page = 1, limit = 25) => {
  const response = await api.get("/admin/audit-logs", {
    params: { page, limit },
  });
  return response.data;
};

// PUBLIC ENGAGEMENT
export const subscribeNewsletter = async (email, source = "footer") => {
  const response = await api.post("/newsletter/subscribe", { email, source });
  return response.data;
};

export const submitContactMessage = async (payload) => {
  const response = await api.post("/contact", payload);
  return response.data;
};
