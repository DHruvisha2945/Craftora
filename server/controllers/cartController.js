const mongoose = require("mongoose");
const Cart = require("../models/cartModel");
const Product = require("../models/productModel");
const { calculateShippingCharge } = require("../services/orderStatusService");

const populateCart = async (cart) => {
  await cart.populate([
    {
      path: "items.product",
      match: { isActive: true },
      populate: [
        {
          path: "artisan",
          select: "name role artisanStatus",
          match: { role: "artisan", artisanStatus: "approved" }
        },
        {
          path: "category",
          select: "name",
          match: { isActive: true }
        }
      ]
    },
    {
      path: "savedForLater.product",
      match: { isActive: true },
      populate: [
        {
          path: "artisan",
          select: "name role artisanStatus",
          match: { role: "artisan", artisanStatus: "approved" }
        },
        {
          path: "category",
          select: "name",
          match: { isActive: true }
        }
      ]
    }
  ]);

  return cart;
};

const formatCartResponse = (cart) => {
  let subtotal = 0;
  let totalItems = 0;

  const items = (cart?.items || [])
    .filter(
      (item) => item.product && item.product.artisan && item.product.category
    )
    .map((item) => {
      const product = item.product;
      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;
      totalItems += item.quantity;

      return {
        product,
        quantity: item.quantity,
        itemTotal
      };
    });

  const savedForLater = (cart?.savedForLater || [])
    .filter(
      (entry) => entry.product && entry.product.artisan && entry.product.category
    )
    .map((entry) => entry.product);

  const shippingCharge = calculateShippingCharge(subtotal);
  const totalAmount = subtotal + shippingCharge;

  return {
    totalItems,
    subtotal,
    shippingCharge,
    totalAmount,
    items,
    savedForLater
  };
};

const getAvailableProduct = async (productId) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true
  })
    .populate({
      path: "artisan",
      select: "role artisanStatus name",
      match: { role: "artisan", artisanStatus: "approved" }
    })
    .populate({
      path: "category",
      select: "name",
      match: { isActive: true }
    });

  if (!product || !product.artisan || !product.category) {
    return null;
  }

  return product;
};

// ADD PRODUCT TO CART
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    const product = await getAvailableProduct(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable"
      });
    }

    if (product.stock <= 0) {
      return res.status(400).json({
        success: false,
        message: "This product is currently out of stock"
      });
    }

    let cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      cart = new Cart({ customer: req.user._id, items: [], savedForLater: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    const newQuantity = existingItem ? existingItem.quantity + qty : qty;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} units are available`
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }

    // Remove from savedForLater if it was there
    cart.savedForLater = (cart.savedForLater || []).filter(
      (entry) => entry.product.toString() !== productId
    );

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add product to cart"
    });
  }
};

// GET CUSTOMER CART
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ customer: req.user._id });

    if (!cart) {
      return res.status(200).json({
        success: true,
        totalItems: 0,
        subtotal: 0,
        shippingCharge: 0,
        totalAmount: 0,
        items: [],
        savedForLater: []
      });
    }

    await populateCart(cart);

    return res.status(200).json({
      success: true,
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Get cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch cart"
    });
  }
};

// UPDATE CART ITEM QUANTITY
const updateCartQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    const product = await getAvailableProduct(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable"
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} units are available`
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart"
      });
    }

    item.quantity = quantity;

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Update cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update cart quantity"
    });
  }
};

// REMOVE PRODUCT FROM CART
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const originalLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (cart.items.length === originalLength) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart"
      });
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove product from cart"
    });
  }
};

// CLEAR CUSTOMER CART
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ customer: req.user._id });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty",
        totalItems: 0,
        subtotal: 0,
        shippingCharge: 0,
        totalAmount: 0,
        items: [],
        savedForLater: []
      });
    }

    cart.items = [];
    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to clear cart"
    });
  }
};

// SAVE CART ITEM FOR LATER
const saveForLater = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await getAvailableProduct(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    let cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      cart = new Cart({ customer: req.user._id, items: [], savedForLater: [] });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    const alreadySaved = (cart.savedForLater || []).some(
      (entry) => entry.product.toString() === productId
    );
    if (!alreadySaved) {
      cart.savedForLater.push({ product: productId });
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Saved for later",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Save for later error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save item for later"
    });
  }
};

// MOVE SAVED ITEM BACK TO CART
const moveSavedToCart = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await getAvailableProduct(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable"
      });
    }

    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        message: "This product is currently out of stock"
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    cart.savedForLater = (cart.savedForLater || []).filter(
      (entry) => entry.product.toString() !== productId
    );

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity = Math.min(product.stock, existingItem.quantity + 1);
    } else {
      cart.items.push({ product: productId, quantity: 1 });
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Moved to shopping bag",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Move saved to cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to move item to cart"
    });
  }
};

// REMOVE FROM SAVED FOR LATER
const removeSavedItem = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    cart.savedForLater = (cart.savedForLater || []).filter(
      (entry) => entry.product.toString() !== productId
    );

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      message: "Removed from saved items",
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Remove saved error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove saved item"
    });
  }
};

// SYNC GUEST CART ITEMS INTO AUTHENTICATED DB CART
const syncCart = async (req, res) => {
  try {
    const { items = [] } = req.body;

    let cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      cart = new Cart({ customer: req.user._id, items: [], savedForLater: [] });
    }

    if (Array.isArray(items)) {
      for (const entry of items) {
        const productId = entry?.productId;
        const qty = Number(entry?.quantity || 1);

        if (!mongoose.isValidObjectId(productId) || !Number.isInteger(qty) || qty < 1) {
          continue;
        }

        const product = await getAvailableProduct(productId);
        if (!product || product.stock < 1) continue;

        const existingItem = cart.items.find(
          (i) => i.product.toString() === String(productId)
        );

        if (existingItem) {
          existingItem.quantity = Math.min(
            product.stock,
            Math.max(existingItem.quantity, qty)
          );
        } else {
          cart.items.push({
            product: product._id,
            quantity: Math.min(product.stock, qty)
          });
        }
      }
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      success: true,
      ...formatCartResponse(cart)
    });
  } catch (error) {
    console.error("Sync cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to sync cart"
    });
  }
};

module.exports = {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  saveForLater,
  moveSavedToCart,
  removeSavedItem,
  syncCart
};
