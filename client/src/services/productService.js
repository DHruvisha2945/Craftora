
import api from "./api";

// Customer: get all products with optional filters
export const getProducts = async (filters = {}) => {
  const response = await api.get("/products", { params: filters });
  return response.data;
};

// Customer: get one product
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

// Artisan: get logged-in artisan's products
export const getMyProducts = async () => {
  const response = await api.get("/products/my-products");
  return response.data;
};

// Artisan: create product
export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

// Artisan: update product
export const updateProduct = async (id, productData) => {
  const isFormData = productData instanceof FormData;

  const response = await api.put(`/products/${id}`, productData, {
    headers: isFormData
      ? { "Content-Type": "multipart/form-data" }
      : {},
  });

  return response.data;
};

// Admin/Artisan: delete product
export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};
