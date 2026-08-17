require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const helmet = require('helmet');

const config = require('./config');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

const authRouter = require('./router/auth.router');
const contactRouter = require('./router/contact.router');
const categoryRouter = require('./router/addcategory.router');
const projectRouter = require('./router/project.router');
const viewRouter = require('./router/view.router');
const settingsRouter = require('./router/settings.router');

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = require('socket.io')(server, {
  cors: {
    origin: config.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  },
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('join_admin', () => {
    socket.join('admin_room');
    logger.info(`Socket ${socket.id} joined admin_room`);
  });

  socket.on('new_contact', (data) => {
    io.to('admin_room').emit('admin_notification', data);
  });

  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
  });
});

// Middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate limiting
app.use('/api', apiLimiter);

// Routes
app.use('/api', authRouter);
app.use('/api', contactRouter);
app.use('/api', categoryRouter);
app.use('/api', projectRouter);
app.use('/api', viewRouter);
app.use('/api/settings', settingsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Start server
server.listen(config.port, () => {
  logger.info(`Server running on port ${config.port}`);
});

module.exports = { app, server, io };
