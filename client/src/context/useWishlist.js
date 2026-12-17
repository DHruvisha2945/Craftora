
import { useContext } from "react";
import { WishlistContext } from "./WishlistContextValue";

export const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
};

export default useWishlist;
