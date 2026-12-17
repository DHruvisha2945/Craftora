import api from "./api";

export const getCartApi = async () => {
  const response = await api.get("/cart");
  return response.data;
};

export const addToCartApi = async (productId, quantity = 1) => {
  const response = await api.post("/cart", { productId, quantity });
  return response.data;
};

export const updateCartQuantityApi = async (productId, quantity) => {
  const response = await api.patch(`/cart/${productId}`, { quantity });
  return response.data;
};

export const removeFromCartApi = async (productId) => {
  const response = await api.delete(`/cart/${productId}`);
  return response.data;
};

export const clearCartApi = async () => {
  const response = await api.delete("/cart");
  return response.data;
};

export const saveForLaterApi = async (productId) => {
  const response = await api.post(`/cart/save-for-later/${productId}`);
  return response.data;
};

export const moveSavedToCartApi = async (productId) => {
  const response = await api.post(`/cart/move-to-cart/${productId}`);
  return response.data;
};

export const removeSavedItemApi = async (productId) => {
  const response = await api.delete(`/cart/saved/${productId}`);
  return response.data;
};

export const syncCartApi = async (items) => {
  const response = await api.post("/cart/sync", { items });
  return response.data;
};

export const getWishlistApi = async () => {
  const response = await api.get("/wishlist");
  return response.data;
};

export const addToWishlistApi = async (productId) => {
  const response = await api.post("/wishlist", { productId });
  return response.data;
};

export const removeFromWishlistApi = async (productId) => {
  const response = await api.delete(`/wishlist/${productId}`);
  return response.data;
};

export const syncWishlistApi = async (productIds) => {
  const response = await api.post("/wishlist/sync", { productIds });
  return response.data;
};
