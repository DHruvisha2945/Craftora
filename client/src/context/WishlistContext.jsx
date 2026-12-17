import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { WishlistContext } from "./WishlistContextValue";
import { useAuth } from "./useAuth";
import {
  getWishlistApi,
  addToWishlistApi,
  removeFromWishlistApi,
  syncWishlistApi,
} from "../services/cartWishlistService";

const STORAGE_KEY = "craftoraWishlist";

const getProductId = (product) =>
  String(
    product?._id ||
      product?.id ||
      product?.product?._id ||
      product?.product?.id ||
      ""
  );

const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id || ""));

const readWishlist = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const isCustomer = user?.role === "customer";

  const [items, setItems] = useState(readWishlist);

  useEffect(() => {
    if (!isCustomer) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isCustomer]);

  useEffect(() => {
    let active = true;

    const loadAndSync = async () => {
      if (!isCustomer) {
        if (!user && active) setItems(readWishlist());
        return;
      }

      try {
        const guestIds = readWishlist()
          .map(getProductId)
          .filter(isMongoId);

        let data;
        if (guestIds.length > 0) {
          data = await syncWishlistApi(guestIds);
          localStorage.removeItem(STORAGE_KEY);
        } else {
          data = await getWishlistApi();
        }

        if (active) {
          setItems(data?.wishlist?.products || []);
        }
      } catch {
        // Keep existing wishlist on transient failure
      }
    };

    loadAndSync();

    return () => {
      active = false;
    };
  }, [isCustomer, user]);

  const isWishlisted = useCallback(
    (productId) =>
      items.some((item) => getProductId(item) === String(productId)),
    [items]
  );

  const addToWishlist = useCallback(
    async (product) => {
      if (!product) return;
      const productId = getProductId(product);
      if (!productId) return;

      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await addToWishlistApi(productId);
          setItems(data?.wishlist?.products || []);
          toast.success(`${product.name} saved to your wishlist.`);
          return;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to save to wishlist."
          );
          return;
        }
      }

      setItems((prev) =>
        prev.some((item) => getProductId(item) === productId)
          ? prev
          : [...prev, product]
      );
      toast.success(`${product.name} saved to your wishlist.`);
    },
    [isCustomer]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      const idStr = String(productId);

      if (isCustomer && isMongoId(idStr)) {
        try {
          const data = await removeFromWishlistApi(idStr);
          setItems(data?.wishlist?.products || []);
          toast.success("Removed from wishlist.");
          return;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to update wishlist."
          );
          return;
        }
      }

      setItems((prev) => prev.filter((item) => getProductId(item) !== idStr));
      toast.success("Removed from wishlist.");
    },
    [isCustomer]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      if (!product) return;
      const productId = getProductId(product);
      if (!productId) return;

      if (isWishlisted(productId)) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(product);
      }
    },
    [isWishlisted, addToWishlist, removeFromWishlist]
  );

  const clearWishlist = useCallback(() => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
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
