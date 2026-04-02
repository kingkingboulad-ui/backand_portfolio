
const express = require('express');

const router = express.Router();
const db = require('../db/connectiondb');



const incrementSiteVisits = async (req, res) => {
    try {
        await db.execute("UPDATE site_analytics SET total_visits = total_visits + 1 WHERE id = 1");
        res.status(200).json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "فشل تحديث الزيارات" });
    }
};





const getStats = async (req, res) => {
    try {
     
        const [projectCount] = await db.execute("SELECT COUNT(*) as total FROM projects");
        
       
        const [visitData] = await db.execute("SELECT total_visits FROM site_analytics WHERE id = 1");

    
        const [messageCount] = await db.execute("SELECT COUNT(*) as total FROM contact");

        res.json({
            totalProjects: projectCount[0].total,
            totalVisits: visitData[0] ? visitData[0].total_visits : 0,
            totalMessages: messageCount[0].total 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "خطأ في جلب البيانات" });
    }
};

const getLatestProjects = async (req, res) => {
    try {
      
        const [rows] = await db.execute("SELECT * FROM projects ORDER BY id DESC LIMIT 3");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "خطأ في جلب المشاريع الأخيرة" });
    }
};




module.exports = {  incrementSiteVisits, getStats,getLatestProjects };