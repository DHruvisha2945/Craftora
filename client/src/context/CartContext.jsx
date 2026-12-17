import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { CartContext } from "./CartContextValue";
import { useAuth } from "./useAuth";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from "../utils/constants";
import {
  getCartApi,
  addToCartApi,
  updateCartQuantityApi,
  removeFromCartApi,
  clearCartApi,
  saveForLaterApi,
  moveSavedToCartApi,
  removeSavedItemApi,
  syncCartApi,
} from "../services/cartWishlistService";

const STORAGE_KEY = "craftoraCart";
const SAVED_STORAGE_KEY = "craftoraSavedForLater";

const getProductId = (product) =>
  String(
    product?._id ||
      product?.id ||
      product?.product?._id ||
      product?.product?.id ||
      ""
  );

const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id || ""));

const readStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const isCustomer = user?.role === "customer";

  const [items, setItems] = useState(() => readStorage(STORAGE_KEY));
  const [savedForLater, setSavedForLater] = useState(() =>
    readStorage(SAVED_STORAGE_KEY)
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Persist guest cart in localStorage when not logged in as customer
  useEffect(() => {
    if (!isCustomer) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isCustomer]);

  useEffect(() => {
    if (!isCustomer) {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedForLater));
    }
  }, [savedForLater, isCustomer]);

  // Sync with MongoDB cart when customer logs in
  const refreshCart = useCallback(async () => {
    if (!isCustomer) return;
    try {
      setSyncing(true);
      const guestItems = readStorage(STORAGE_KEY);
      if (guestItems.length > 0) {
        const payload = guestItems
          .map((item) => ({
            productId: getProductId(item.product),
            quantity: Number(item.quantity || 1),
          }))
          .filter((entry) => isMongoId(entry.productId));

        if (payload.length > 0) {
          const synced = await syncCartApi(payload);
          setItems(synced.items || []);
          setSavedForLater(synced.savedForLater || []);
          localStorage.removeItem(STORAGE_KEY);
          return;
        }
      }

      const data = await getCartApi();
      setItems(data.items || []);
      setSavedForLater(data.savedForLater || []);
    } catch {
      // Keep local state if transient fetch fails
    } finally {
      setSyncing(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    let active = true;
    const syncOnAuthChange = async () => {
      if (isCustomer) {
        await refreshCart();
      } else if (!user && active) {
        setItems(readStorage(STORAGE_KEY));
        setSavedForLater(readStorage(SAVED_STORAGE_KEY));
      }
    };
    syncOnAuthChange();
    return () => {
      active = false;
    };
  }, [isCustomer, user, refreshCart]);

  const addToCart = useCallback(
    async (product, quantity = 1, { openDrawer = false } = {}) => {
      if (!product) return false;
      const productId = getProductId(product);
      if (!productId) return false;

      const amount = Math.max(1, Number(quantity) || 1);
      const stock = Number(product.stock ?? 0);

      if (stock <= 0) {
        toast.error("This creation is currently out of stock.");
        return false;
      }

      const existing = items.find(
        (item) => getProductId(item.product) === productId
      );
      const currentQty = Number(existing?.quantity || 0);
      if (currentQty + amount > stock) {
        toast.error(`Only ${stock} unit(s) available in stock.`);
        return false;
      }

      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await addToCartApi(productId, amount);
          setItems(data.items || []);
          setSavedForLater(data.savedForLater || []);
          toast.success(`${product.name} added to your bag.`);
          if (openDrawer) setCartDrawerOpen(true);
          return true;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to add to shopping bag."
          );
          return false;
        }
      }

      setItems((prev) => {
        const match = prev.find((i) => getProductId(i.product) === productId);
        if (match) {
          return prev.map((i) =>
            getProductId(i.product) === productId
              ? { ...i, quantity: Math.min(stock, Number(i.quantity || 0) + amount) }
              : i
          );
        }
        return [...prev, { product, quantity: Math.min(stock, amount) }];
      });
      setSavedForLater((prev) =>
        prev.filter((p) => getProductId(p) !== productId)
      );
      toast.success(`${product.name} added to your bag.`);
      if (openDrawer) setCartDrawerOpen(true);
      return true;
    },
    [items, isCustomer]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      const amount = Number(quantity);
      if (!Number.isInteger(amount) || amount < 1) return;

      const existing = items.find(
        (i) => getProductId(i.product) === String(productId)
      );
      const stock = Number(existing?.product?.stock ?? Infinity);
      if (amount > stock) {
        toast.error(`Only ${stock} unit(s) available.`);
        return;
      }

      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await updateCartQuantityApi(productId, amount);
          setItems(data.items || []);
          setSavedForLater(data.savedForLater || []);
          return;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to update quantity."
          );
          return;
        }
      }

      setItems((prev) =>
        prev.map((item) =>
          getProductId(item.product) === String(productId)
            ? { ...item, quantity: amount }
            : item
        )
      );
    },
    [items, isCustomer]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await removeFromCartApi(productId);
          setItems(data.items || []);
          setSavedForLater(data.savedForLater || []);
          toast.success("Item removed from bag.");
          return;
        } catch (err) {
          toast.error(err?.response?.data?.message || "Unable to remove item.");
          return;
        }
      }

      setItems((prev) =>
        prev.filter((item) => getProductId(item.product) !== String(productId))
      );
      toast.success("Item removed from bag.");
    },
    [isCustomer]
  );

  const clearCart = useCallback(
    async ({ silent = false } = {}) => {
      if (isCustomer) {
        try {
          await clearCartApi();
        } catch {
          // Proceed with local clear after order creation
        }
      }
      setItems([]);
      localStorage.removeItem(STORAGE_KEY);
      if (!silent) {
        toast.success("Shopping bag cleared.");
      }
    },
    [isCustomer]
  );

  const saveForLater = useCallback(
    async (product) => {
      const productId = getProductId(product);
      if (!productId) return;

      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await saveForLaterApi(productId);
          setItems(data.items || []);
          setSavedForLater(data.savedForLater || []);
          toast.success("Saved for later.");
          return;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to save item for later."
          );
          return;
        }
      }

      setItems((prev) =>
        prev.filter((item) => getProductId(item.product) !== productId)
      );
      setSavedForLater((prev) =>
        prev.some((p) => getProductId(p) === productId)
          ? prev
          : [...prev, product?.product || product]
      );
      toast.success("Saved for later.");
    },
    [isCustomer]
  );

  const moveSavedToCart = useCallback(
    async (product) => {
      const productId = getProductId(product);
      if (!productId) return;

      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await moveSavedToCartApi(productId);
          setItems(data.items || []);
          setSavedForLater(data.savedForLater || []);
          toast.success("Moved to your shopping bag.");
          return;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to move item to bag."
          );
          return;
        }
      }

      const prodObj = product?.product || product;
      if (Number(prodObj?.stock ?? 0) < 1) {
        toast.error("This product is currently out of stock.");
        return;
      }

      setSavedForLater((prev) =>
        prev.filter((p) => getProductId(p) !== productId)
      );
      await addToCart(prodObj, 1);
    },
    [isCustomer, addToCart]
  );

  const removeSavedItem = useCallback(
    async (productId) => {
      if (isCustomer && isMongoId(productId)) {
        try {
          const data = await removeSavedItemApi(productId);
          setItems(data.items || []);
          setSavedForLater(data.savedForLater || []);
          toast.success("Removed from saved items.");
          return;
        } catch (err) {
          toast.error(
            err?.response?.data?.message || "Unable to remove saved item."
          );
          return;
        }
      }

      setSavedForLater((prev) =>
        prev.filter((p) => getProductId(p) !== String(productId))
      );
      toast.success("Removed from saved items.");
    },
    [isCustomer]
  );

  const cartCount = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = items.reduce(
    (total, item) =>
      total + Number(item.product?.price || 0) * Number(item.quantity || 0),
    0
  );

  const shippingCharge =
    cartTotal <= 0
      ? 0
      : cartTotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;

  const grandTotal = cartTotal + shippingCharge;

  const value = useMemo(
    () => ({
      items,
      cartItems: items,
      savedForLater,
      cartCount,
      cartTotal,
      subtotal: cartTotal,
      shippingCharge,
      grandTotal,
      syncing,
      cartDrawerOpen,
      setCartDrawerOpen,
      refreshCart,
      addToCart,
      addItem: addToCart,
      updateQuantity,
      updateCartItem: updateQuantity,
      removeFromCart,
      removeItem: removeFromCart,
      clearCart,
      removeAllItems: clearCart,
      saveForLater,
      moveSavedToCart,
      removeSavedItem,
    }),
    [
      items,
      savedForLater,
      cartCount,
      cartTotal,
      shippingCharge,
      grandTotal,
      syncing,
      cartDrawerOpen,
      refreshCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      saveForLater,
      moveSavedToCart,
      removeSavedItem,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
