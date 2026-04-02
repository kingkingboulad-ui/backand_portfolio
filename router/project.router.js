const express = require('express');
const router = express.Router();
const projectcontroller = require('../controller/projectcontroller')
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // تأكد من إنشاء مجلد باسم uploads يدويًا
    },
    filename: (req, file, cb) => {
        // تسمية الملف: التاريخ + الاسم الأصلي
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

router.post('/project',upload.single('image'), projectcontroller.saveproject)

router.get('/project', projectcontroller.getproject)
router.delete('/project/:id', projectcontroller.deleteProject)




module.exports = router;