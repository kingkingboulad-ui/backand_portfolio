const db = require('../db/connectiondb');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const saveProject = async (req, res) => {
  try {
    const { title, category, live_demo_url, github_url, description } = req.validatedBody || req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const sql = `
      INSERT INTO projects (title, category, image_url, live_demo_url, github_url, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
      title,
      category || null,
      image_url,
      live_demo_url || null,
      github_url || null,
      description || null,
    ]);

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: {
        id: result.insertId,
        title,
        category,
        image_url,
        live_demo_url,
        github_url,
        description,
      },
    });
  } catch (error) {
    logger.error('Project save error:', error);
    res.status(500).json({ success: false, message: 'Failed to create project' });
  }
};

const getProjects = async (req, res) => {
  try {
    const { category, search } = req.query;

    let sql = 'SELECT * FROM projects';
    const params = [];
    const conditions = [];

    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }

    if (search) {
      conditions.push('(title LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC';

    const [rows] = await db.execute(sql, params);

    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    logger.error('Projects fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch projects' });
  }
};

const getProjectById = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.execute('SELECT * FROM projects WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    logger.error('Project fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch project' });
  }
};

const updateProject = async (req, res) => {
  const { id } = req.params;
  const { title, category, live_demo_url, github_url, description, status } = req.body;

  try {
    const [existing] = await db.execute('SELECT * FROM projects WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    let image_url = existing[0].image_url;

    if (req.file) {
      if (image_url) {
        const oldPath = path.join(__dirname, '..', image_url);
        fs.unlink(oldPath, (err) => {
          if (err) logger.error('Failed to delete old image:', err.message);
        });
      }
      image_url = `/uploads/${req.file.filename}`;
    }

    const sql = `
      UPDATE projects SET
        title = COALESCE(?, title),
        category = COALESCE(?, category),
        image_url = COALESCE(?, image_url),
        live_demo_url = COALESCE(?, live_demo_url),
        github_url = COALESCE(?, github_url),
        description = COALESCE(?, description),
        status = COALESCE(?, status)
      WHERE id = ?
    `;

    await db.execute(sql, [
      title || null,
      category || null,
      req.file ? image_url : null,
      live_demo_url || null,
      github_url || null,
      description || null,
      status || null,
      id,
    ]);

    res.json({
      success: true,
      message: 'Project updated successfully',
    });
  } catch (error) {
    logger.error('Project update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update project' });
  }
};

const deleteProject = async (req, res) => {
  const { id } = req.params;

  try {
    const [project] = await db.execute('SELECT image_url FROM projects WHERE id = ?', [id]);

    if (project.length === 0) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    await db.execute('DELETE FROM projects WHERE id = ?', [id]);

    const imageUrl = project[0].image_url;
    if (imageUrl) {
      const fullPath = path.join(__dirname, '..', imageUrl);
      fs.unlink(fullPath, (err) => {
        if (err) logger.error('Failed to delete image file:', err.message);
      });
    }

    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    logger.error('Project delete error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete project' });
  }
};

module.exports = { saveProject, getProjects, getProjectById, updateProject, deleteProject };
