
const mongoose = require("mongoose");
const Address = require("../models/addressModel");

// ADD NEW ADDRESS
const addAddress = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      addressLine,
      landmark,
      city,
      state,
      pincode,
      country,
      addressType,
      isDefault
    } = req.body;

    if (
      !fullName?.trim() ||
      !phone?.trim() ||
      !addressLine?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required address details"
      });
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number"
      });
    }

    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit pincode"
      });
    }

    const validTypes = ["home", "work", "other"];

    if (addressType && !validTypes.includes(addressType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address type"
      });
    }

    const addressCount = await Address.countDocuments({
      customer: req.user._id
    });

    const shouldBeDefault = isDefault === true || addressCount === 0;

    if (shouldBeDefault) {
      await Address.updateMany(
        { customer: req.user._id },
        { isDefault: false }
      );
    }

    const address = await Address.create({
      customer: req.user._id,
      fullName,
      phone,
      addressLine,
      landmark,
      city,
      state,
      pincode,
      country,
      addressType,
      isDefault: shouldBeDefault
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address
    });

  } catch (error) {
    console.error("Add Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add address"
    });
  }
};


// GET ALL CUSTOMER ADDRESSES
const getMyAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({
      customer: req.user._id
    }).sort({ isDefault: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: addresses.length,
      addresses
    });

  } catch (error) {
    console.error("Get Addresses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch addresses"
    });
  }
};


// UPDATE ADDRESS
const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID"
      });
    }

    const address = await Address.findOne({
      _id: id,
      customer: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    const allowedFields = [
      "fullName",
      "phone",
      "addressLine",
      "landmark",
      "city",
      "state",
      "pincode",
      "country",
      "addressType"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        address[field] = req.body[field];
      }
    });

    if (address.phone && !/^[6-9]\d{9}$/.test(address.phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number"
      });
    }

    if (address.pincode && !/^[1-9]\d{5}$/.test(address.pincode)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit pincode"
      });
    }

    if (
      req.body.addressType !== undefined &&
      !["home", "work", "other"].includes(req.body.addressType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid address type"
      });
    }

    if (req.body.isDefault === true) {
      await Address.updateMany(
        {
          customer: req.user._id,
          _id: { $ne: id }
        },
        { isDefault: false }
      );

      address.isDefault = true;
    }

    await address.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address
    });

  } catch (error) {
    console.error("Update Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update address"
    });
  }
};


// SET DEFAULT ADDRESS
const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID"
      });
    }

    const address = await Address.findOne({
      _id: id,
      customer: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    await Address.updateMany(
      { customer: req.user._id },
      { isDefault: false }
    );

    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      address
    });

  } catch (error) {
    console.error("Set Default Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to set default address"
    });
  }
};


// DELETE ADDRESS
const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID"
      });
    }

    const address = await Address.findOne({
      _id: id,
      customer: req.user._id
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    const wasDefault = address.isDefault;

    await address.deleteOne();

    if (wasDefault) {
      const nextAddress = await Address.findOne({
        customer: req.user._id
      }).sort({ createdAt: -1 });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully"
    });

  } catch (error) {
    console.error("Delete Address Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete address"
    });
  }
};


module.exports = {
  addAddress,
  getMyAddresses,
  updateAddress,
  setDefaultAddress,
  deleteAddress
};
