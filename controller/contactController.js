const db = require('../db/connectiondb');
const logger = require('../utils/logger');

const savecontact = async (req, res) => {
  const { name, email, message, subject } = req.validatedBody || req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and message are required',
    });
  }

  try {
    const sql = 'INSERT INTO contact (name, email, subject, message) VALUES (?, ?, ?, ?)';
    const [result] = await db.execute(sql, [name, email, subject || null, message]);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: { id: result.insertId },
    });
  } catch (error) {
    logger.error('Contact save error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save message',
    });
  }
};

const getContacts = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM contact ORDER BY created_at DESC'
    );
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    logger.error('Contact fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contacts',
    });
  }
};

const updateContactStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['unread', 'read', 'archived'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status value',
    });
  }

  try {
    await db.execute('UPDATE contact SET status = ? WHERE id = ?', [status, id]);
    res.json({
      success: true,
      message: 'Contact status updated',
    });
  } catch (error) {
    logger.error('Contact update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contact',
    });
  }
};

const deleteContact = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.execute('DELETE FROM contact WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (error) {
    logger.error('Contact delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete contact',
    });
  }
};

module.exports = { savecontact, getContacts, updateContactStatus, deleteContact };
