const express = require('express');
const router = express.Router();
const projectController = require('../controller/projectController');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createProjectSchema } = require('../validations/project.validation');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpg, png, gif, webp)'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/project', projectController.getProjects);
router.get('/project/:id', projectController.getProjectById);
router.post('/project', authenticateAdmin, upload.single('image'), projectController.saveProject);
router.put('/project/:id', authenticateAdmin, upload.single('image'), projectController.updateProject);
router.delete('/project/:id', authenticateAdmin, projectController.deleteProject);

module.exports = router;
