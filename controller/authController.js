const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/connectiondb');
const config = require('../config');
const logger = require('../utils/logger');

const ENV_EMAIL = process.env.ADMIN_EMAIL;
const ENV_PASSWORD = process.env.ADMIN_PASSWORD;

const login = async (req, res) => {
  const { email, password } = req.validatedBody;

  try {
    // Check database first
    let adminName = null;
    let adminId = null;

    try {
      const [rows] = await db.execute('SELECT * FROM admin_users WHERE email = ?', [email]);
      if (rows.length > 0) {
        const admin = rows[0];
        const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
        if (isPasswordValid) {
          adminName = admin.name;
          adminId = admin.id;
        }
      }
    } catch (dbErr) {
      logger.warn('DB admin lookup failed, trying env fallback:', dbErr.message);
    }

    // Fallback to .env credentials
    if (adminId === null && email === ENV_EMAIL && password === ENV_PASSWORD) {
      adminName = 'Admin';
      adminId = 0;
    }

    if (adminId === null) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      { id: adminId, email, role: 'admin' },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: {
          id: adminId,
          name: adminName,
          email,
        },
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, created_at FROM admin_users WHERE id = ?',
      [req.admin.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found',
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    logger.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current and new password are required',
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 6 characters',
    });
  }

  // Env admin (id=0) cannot change password via DB
  if (req.admin.id === 0) {
    return res.status(400).json({
      success: false,
      message: 'Cannot change password for env-based admin. Update .env file instead.',
    });
  }

  try {
    const [rows] = await db.execute('SELECT * FROM admin_users WHERE id = ?', [req.admin.id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found',
      });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, rows[0].password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await db.execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [hashedPassword, req.admin.id]);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    logger.error('Password change error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = { login, getProfile, changePassword };
