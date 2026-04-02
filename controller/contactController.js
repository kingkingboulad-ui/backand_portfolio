const db = require('../db/connectiondb');

const savecontact = async (req, res) => {
    const { name, email, message, subject } = req.body;


    if (!name || !email || !message) {
        return res.status(400).json({ message: "يرجى ملء جميع الحقول المطلوبة (الاسم، الإيميل، الرسالة)" });
    }

    try {
  
        const sql = "INSERT INTO contact (name, email, subject, message) VALUES (?, ?, ?, ?)";
        
 
        const [result] = await db.execute(sql, [name, email, subject, message]);

  
        res.status(201).json({
            success: true,
            message: "تم استلام رسالتك بنجاح، شكراً لتواصلك!",
            data: { id: result.insertId }
        });

    } catch (error) {
    
        console.error("Database Error:", error);
        res.status(500).json({
            success: false,
            message: "عذراً، حدث خطأ فني أثناء محاولة حفظ البيانات."
        });
    }
};

module.exports = { savecontact };