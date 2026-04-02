
const db = require('../db/connectiondb')
const fs = require('fs');    
const path = require('path'); 
const saveproject = async (req, res) => {
    try {
        const { title, category, live_demo_url, github_url, description } = req.body;

        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        const sql = `
            INSERT INTO projects 
            (title, category, image_url, live_demo_url, github_url, description) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const values = [title, category, image_url, live_demo_url, github_url, description];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "تم حفظ المشروع والصورة بنجاح",
            projectId: result.insertId,
            imageUrl: image_url
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "خطأ في السيرفر" });
    }
}



const getproject = async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT * FROM projects ORDER BY id ASC");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "خطأ في جلب التصنيفات" });
    }
}




const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

     
        const [project] = await db.execute("SELECT image_url FROM projects WHERE id = ?", [id]);

        if (project.length === 0) {
            return res.status(404).json({ success: false, message: "المشروع غير موجود" });
        }

        const imageUrl = project[0].image_url;

    
        await db.execute("DELETE FROM projects WHERE id = ?", [id]);

        
        if (imageUrl) {
          
            const fullPath = path.join(__dirname, '..', imageUrl);

            fs.unlink(fullPath, (err) => {
                if (err) console.error("لم يتم حذف ملف الصورة من المجلد:", err);
            });
        }

        res.status(200).json({ success: true, message: "تم حذف المشروع بنجاح" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "خطأ في حذف المشروع" });
    }
};


module.exports = { saveproject, getproject, deleteProject }