const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const SocketService = require('./services/socketService');

// Load env vars
require('dotenv').config({ path: './config/config.env' });

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  logger.info(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
  );
});

// Initialize WebSocket server
const socketService = new SocketService(server);

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  logger.error(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});