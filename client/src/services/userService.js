
import api from "./api";

// Get all registered users (Admin)
export const getAllUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// Update customer profile
export const updateProfile = async (profileData) => {
  const response = await api.put("/users/profile", profileData);
  return response.data;
};

// Update artisan shop profile
export const updateShopProfile = async (shopData) => {
  const response = await api.put("/users/shop-profile", shopData);
  return response.data;
};

// Approve or reject an artisan
export const updateUserStatus = async (id, statusData) => {
  const response = await api.patch(`/users/${id}/status`, statusData);
  return response.data;
};

// Get admin notifications
export const getNotifications = async () => {
  const response = await api.get("/notifications");
  return response.data;
};

// Mark notification as read
export const markNotificationRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};
