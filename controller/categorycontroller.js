const db = require('../db/connectiondb');
const logger = require('../utils/logger');

const getCategories = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM categories ORDER BY created_at DESC');
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    logger.error('Categories fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
};

const saveCategory = async (req, res) => {
  const { name, description } = req.validatedBody || req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Category name is required' });
  }

  try {
    const sql = 'INSERT INTO categories (name, description) VALUES (?, ?)';
    const [result] = await db.execute(sql, [name, description || null]);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { id: result.insertId, name, description },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Category already exists' });
    }
    logger.error('Category save error:', error);
    res.status(500).json({ success: false, message: 'Failed to create category' });
  }
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.execute('DELETE FROM categories WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    logger.error('Category delete error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete category' });
  }
};

const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.validatedBody || req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Category name is required' });
  }

  try {
    const [existing] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await db.execute('UPDATE categories SET name = ?, description = ? WHERE id = ?', [name, description || null, id]);
    res.json({ success: true, message: 'Category updated successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Category name already exists' });
    }
    logger.error('Category update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update category' });
  }
};

module.exports = { getCategories, saveCategory, updateCategory, deleteCategory };
