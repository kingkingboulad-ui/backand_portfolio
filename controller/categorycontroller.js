const db = require('../db/connectiondb');


const svaecategory = async (req, res) => {
    const { name, description } = req.body;


    if (!name) {
        return res.status(400).json({ success: false, message: "اسم التصنيف مطلوب" });
    }

    try {
        const query = "INSERT INTO categories (name, description) VALUES (?, ?)";
        const [result] = await db.execute(query, [name, description]);

        res.status(201).json({
            success: true,
            message: "تم إضافة التصنيف بنجاح",
            categoryId: result.insertId
        });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "حدث خطأ في الخادم" });
    }
}


const getcategory = async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT id, name FROM categories ORDER BY name ASC");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "خطأ في جلب التصنيفات" });
    }
}


module.exports = { svaecategory,getcategory};