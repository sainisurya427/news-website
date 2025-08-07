const WebSocket = require('ws');
const Notification = require('../models/Notification');
const logger = require('../utils/logger');

class SocketService {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Map(); // userId -> WebSocket
    this.setupConnection();
  }

  setupConnection() {
    this.wss.on('connection', (ws, req) => {
      // Authenticate connection using JWT from query params
      const token = req.url.split('token=')[1];
      
      if (!token) {
        ws.close(1008, 'Authentication token missing');
        return;
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        this.clients.set(decoded.id, ws);
        logger.info(`New WebSocket connection for user ${decoded.id}`);

        ws.on('close', () => {
          this.clients.delete(decoded.id);
          logger.info(`WebSocket disconnected for user ${decoded.id}`);
        });

        ws.on('error', (err) => {
          logger.error(`WebSocket error for user ${decoded.id}: ${err}`);
        });

      } catch (err) {
        ws.close(1008, 'Invalid authentication token');
        logger.error(`WebSocket authentication failed: ${err.message}`);
      }
    });
  }

  sendToUser(userId, event, data) {
    const client = this.clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ event, data }));
      return true;
    }
    return false;
  }

  async sendNotification(userId, notificationData) {
    const notification = await Notification.create(notificationData);
    this.sendToUser(userId, 'notification', notification);
    return notification;
  }

  broadcastToAdmins(event, data) {
    let count = 0;
    this.clients.forEach((ws, userId) => {
      // In a real app, you'd check if user is admin before sending
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ event, data }));
        count++;
      }
    });
    return count;
  }

  getConnectedClients() {
    return this.clients.size;
  }
}

module.exports = SocketService;