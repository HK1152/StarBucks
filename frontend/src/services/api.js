import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5211/api",
  withCredentials: true,
});

export const getProducts    = ()                    => api.get("/users/products");
export const getBestsellers = ()                    => api.get("/users/bestsellers");
export const getCart        = ()                    => api.get("/users/cart");
export const addToCart      = (productId, qty = 1) => api.post(`/users/add-to-cart/${productId}`, { quantity: qty });
export const updateCartItem = (itemId, quantity)   => api.put(`/users/cart/${itemId}`, { quantity });
export const removeCartItem = (itemId)             => api.delete(`/users/cart/${itemId}`);
export const placeOrder     = (payload)            => api.post("/users/place-order", payload);

export default api;
