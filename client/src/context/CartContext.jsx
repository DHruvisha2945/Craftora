
import { useEffect, useMemo, useState } from "react";
import { CartContext } from "./CartContextValue";

const STORAGE_KEY = "craftoraCart";

const getProductId = (product) =>
  product?._id ||
  product?.id ||
  product?.product?._id ||
  product?.product?.id;

const readCart = () => {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    if (!product) return;

    const productId = getProductId(product);
    if (!productId) return;

    const amount = Math.max(1, Number(quantity) || 1);

    setItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => getProductId(item.product) === productId
      );

      if (existingItem) {
        return previousItems.map((item) =>
          getProductId(item.product) === productId
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + amount,
              }
            : item
        );
      }

      return [...previousItems, { product, quantity: amount }];
    });
  };

  const updateQuantity = (productId, quantity) => {
    const amount = Number(quantity);

    if (!Number.isFinite(amount) || amount < 1) return;

    setItems((previousItems) =>
      previousItems.map((item) =>
        getProductId(item.product) === productId
          ? { ...item, quantity: amount }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems((previousItems) =>
      previousItems.filter(
        (item) => getProductId(item.product) !== productId
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartCount = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = items.reduce(
    (total, item) =>
      total +
      Number(item.product?.price || 0) *
        Number(item.quantity || 0),
    0
  );

  const value = useMemo(
    () => ({
      items,
      cartItems: items,
      cartCount,
      cartTotal,

      addToCart,
      addItem: addToCart,

      updateQuantity,
      updateCartItem: updateQuantity,

      removeFromCart,
      removeItem: removeFromCart,

      clearCart,
      removeAllItems: clearCart,
    }),
    [items, cartCount, cartTotal]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
