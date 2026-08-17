const db = require('../db/connectiondb');
const logger = require('../utils/logger');

const incrementSiteVisits = async (req, res) => {
  try {
    await db.execute('UPDATE site_analytics SET total_visits = total_visits + 1 WHERE id = 1');
    res.json({ success: true });
  } catch (error) {
    logger.error('Visit increment error:', error);
    res.status(500).json({ success: false, message: 'Failed to update visits' });
  }
};

const getStats = async (req, res) => {
  try {
    const [projectCount] = await db.execute('SELECT COUNT(*) as total FROM projects');
    const [visitData] = await db.execute('SELECT total_visits FROM site_analytics WHERE id = 1');
    const [messageCount] = await db.execute('SELECT COUNT(*) as total FROM contact');
    const [unreadCount] = await db.execute("SELECT COUNT(*) as total FROM contact WHERE status = 'unread'");

    res.json({
      success: true,
      data: {
        totalProjects: projectCount[0].total,
        totalVisits: visitData[0] ? visitData[0].total_visits : 0,
        totalMessages: messageCount[0].total,
        unreadMessages: unreadCount[0].total,
      },
    });
  } catch (error) {
    logger.error('Stats fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

const getLatestProjects = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM projects ORDER BY created_at DESC LIMIT 6');
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    logger.error('Latest projects fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch latest projects' });
  }
};

module.exports = { incrementSiteVisits, getStats, getLatestProjects };
