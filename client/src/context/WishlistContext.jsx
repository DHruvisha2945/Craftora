
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { WishlistContext } from "./WishlistContextValue";

const STORAGE_KEY = "craftoraWishlist";

const getProductId = (product) =>
  String(
    product?._id ||
    product?.id ||
    product?.product?._id ||
    product?.product?.id ||
    ""
  );

const readWishlist = () => {
  try {
    const savedWishlist = localStorage.getItem(STORAGE_KEY);
    const parsedWishlist = savedWishlist
      ? JSON.parse(savedWishlist)
      : [];

    return Array.isArray(parsedWishlist) ? parsedWishlist : [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(readWishlist);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const isWishlisted = useCallback(
    (productId) =>
      items.some(
        (item) => getProductId(item) === String(productId)
      ),
    [items]
  );

  const addToWishlist = useCallback((product) => {
    if (!product) return;

    const productId = getProductId(product);
    if (!productId) return;

    setItems((previousItems) => {
      const exists = previousItems.some(
        (item) => getProductId(item) === productId
      );

      return exists ? previousItems : [...previousItems, product];
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setItems((previousItems) =>
      previousItems.filter(
        (item) => getProductId(item) !== String(productId)
      )
    );
  }, []);

  const toggleWishlist = useCallback((product) => {
    if (!product) return;

    const productId = getProductId(product);
    if (!productId) return;

    setItems((previousItems) => {
      const exists = previousItems.some(
        (item) => getProductId(item) === productId
      );

      return exists
        ? previousItems.filter(
            (item) => getProductId(item) !== productId
          )
        : [...previousItems, product];
    });
  }, []);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo(
    () => ({
      items,
      wishlist: items,
      wishlistCount: items.length,
      addToWishlist,
      toggleWishlist,
      removeFromWishlist,
      isWishlisted,
      clearWishlist,
    }),
    [
      items,
      addToWishlist,
      toggleWishlist,
      removeFromWishlist,
      isWishlisted,
      clearWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
