const { Category, Transaction } = require('../models');
const { Op } = require('sequelize');

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { is_active: true },
      order: [['name', 'ASC']]
    });
    res.json(categories);
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({ error: 'Failed to get categories' });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const category = await Category.findByPk(categoryId);
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json(category);
  } catch (error) {
    console.error('Error getting category:', error);
    res.status(500).json({ error: 'Failed to get category' });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    
    // Validate input
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Category name is required and must be a string' });
    }
    
    const trimmedName = name.trim();
    if (trimmedName.length === 0 || trimmedName.length > 50) {
      return res.status(400).json({ 
        error: 'Category name must be between 1-50 characters' 
      });
    }
    
    // Check if category name already exists (case-insensitive)
    const existingCategory = await Category.findOne({
      where: { 
        name: { [sequelize.Op.iLike]: trimmedName },
        is_active: true 
      }
    });
    
    if (existingCategory) {
      return res.status(409).json({ 
        error: 'Category name already exists' 
      });
    }
    
    // Create new category
    const newCategory = await Category.create({
      name: trimmedName
    });
    
    res.status(201).json(newCategory);
  } catch (error) {
    console.error('Error creating category:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        error: 'Category name must contain only letters, numbers, spaces, hyphens, and underscores' 
      });
    }
    res.status(500).json({ error: 'Failed to create category' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { name } = req.body;
    
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Category name is required and must be a string' });
    }
    
    const trimmedName = name.trim();
    if (trimmedName.length === 0 || trimmedName.length > 50) {
      return res.status(400).json({ 
        error: 'Category name must be between 1-50 characters' 
      });
    }
    
    // Check if another category with this name exists
    const existingCategory = await Category.findOne({
      where: { 
        name: { [sequelize.Op.iLike]: trimmedName },
        id: { [sequelize.Op.ne]: categoryId },
        is_active: true 
      }
    });
    
    if (existingCategory) {
      return res.status(409).json({ 
        error: 'Category name already exists' 
      });
    }
    
    await category.update({ name: trimmedName });
    res.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        error: 'Category name must contain only letters, numbers, spaces, hyphens, and underscores' 
      });
    }
    res.status(500).json({ error: 'Failed to update category' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    // Check if category is in use by any transactions
    const transactionCount = await Transaction.count({
      where: { trcategory_id: categoryId }
    });
    
    if (transactionCount > 0) {
      return res.status(400).json({ 
        error: `Cannot delete category. It is used by ${transactionCount} transactions. Please reassign those transactions first.` 
      });
    }
    
    // Soft delete by setting is_active to false
    await category.update({ is_active: false });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

const checkCategoryUsage = async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    const transactionCount = await Transaction.count({
      where: { trcategory_id: categoryId }
    });
    
    res.json({ 
      inUse: transactionCount > 0, 
      usageCount: transactionCount 
    });
  } catch (error) {
    console.error('Error checking category usage:', error);
    res.status(500).json({ error: 'Failed to check category usage' });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  checkCategoryUsage
};