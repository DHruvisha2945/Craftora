
import api from "./api";

// Create customer order
export const createOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);
  return response.data;
};

// Get logged-in customer's orders
export const getMyOrders = async () => {
  const response = await api.get("/orders/my-orders");
  return response.data;
};

// Get one order
export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

// Get all orders (Admin)
export const getAllOrders = async () => {
  const response = await api.get("/orders");
  return response.data;
};

// Update order status (Artisan/Admin)
export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(`/orders/${id}/status`, {
    orderStatus: status,
  });

  return response.data;
};
