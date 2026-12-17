import api from "./api";

export const getProducts = async (filters = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(filters).filter(
      ([, v]) => v !== undefined && v !== null && v !== ""
    )
  );
  const response = await api.get("/products", { params: cleanParams });
  return response.data;
};

export const getSearchSuggestions = async (q) => {
  const response = await api.get("/products/suggestions", { params: { q } });
  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get("/categories");
  return response.data;
};

export const getMyProducts = async () => {
  const response = await api.get("/products/my-products");
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.patch(`/products/${id}`, productData);
  return response.data;
};

export const updateProductStock = async (id, stock) => {
  const response = await api.patch(`/products/${id}/stock`, { stock });
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};
