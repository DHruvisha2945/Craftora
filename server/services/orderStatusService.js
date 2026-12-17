const FREE_SHIPPING_THRESHOLD = 1499;
const STANDARD_SHIPPING_FEE = 99;

const calculateShippingCharge = (subtotal) => {
  const amount = Number(subtotal || 0);
  if (amount <= 0) return 0;
  return amount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
};

/**
 * Computes the overall order status from individual item statuses
 * across one or more artisans without ever overwriting item statuses.
 */
const deriveOrderStatus = (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    return "pending";
  }

  const statuses = items.map((item) => item.itemStatus || "pending");
  const activeStatuses = statuses.filter((s) => s !== "cancelled");

  if (activeStatuses.length === 0) {
    return "cancelled";
  }

  if (activeStatuses.every((s) => s === "delivered")) {
    return "delivered";
  }

  if (activeStatuses.some((s) => s === "shipped" || s === "delivered")) {
    return "shipped";
  }

  if (activeStatuses.some((s) => s === "processing")) {
    return "processing";
  }

  if (activeStatuses.some((s) => s === "confirmed")) {
    return "confirmed";
  }

  return "pending";
};

module.exports = {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  calculateShippingCharge,
  deriveOrderStatus
};
