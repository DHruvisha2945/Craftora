
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  addAddress,
  getMyAddresses,
  updateAddress,
  setDefaultAddress,
  deleteAddress
} = require("../controllers/addressController");

// All address routes require customer login
router.use(protect, authorizeRoles("customer"));

// Add new address
router.post("/", addAddress);

// Get all my addresses
router.get("/", getMyAddresses);

// Update an address
router.patch("/:id", updateAddress);

// Set default address
router.patch("/:id/default", setDefaultAddress);

// Delete an address
router.delete("/:id", deleteAddress);

module.exports = router;
