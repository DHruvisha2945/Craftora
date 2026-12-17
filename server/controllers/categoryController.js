
const Category = require("../models/categoryModel");

// 1. CREATE CATEGORY (ADMIN)
const createCategory = async (req, res) => {
  try {
    const { name, description, image } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required"
      });
    }

    const categoryName = name.trim();

    const existingCategory = await Category.findOne({
      name: {
        $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i"
      }
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists"
      });
    }

    const category = await Category.create({
      name: categoryName,
      description,
      image
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully!",
      category
    });

  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create category"
    });
  }
};


// 2. GET ALL ACTIVE CATEGORIES (PUBLIC)
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true
    }).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      total: categories.length,
      categories
    });

  } catch (error) {
    console.error("Fetch categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch categories"
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  createCategory,
  getCategories
};
