const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

class SocketService {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map(); // socketId -> user
    this.messages = []; // In-memory message store (use Redis/DB in prod)
  }

  initialize(httpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        credentials: true,
        methods: ["GET", "POST"],
      },
      transports: ["websocket", "polling"],
    });

    this.io.use(this.authMiddleware.bind(this));
    this.io.on("connection", (socket) => this.handleConnection(socket));

    console.log("🔌 Socket.IO initialized");
    return this.io;
  }

  authMiddleware(socket, next) {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid or expired token"));
    }
  }

  handleConnection(socket) {
    const user = socket.user;
    this.connectedUsers.set(socket.id, user);
    console.log(`✅ Connected: ${user.name} (${socket.id})`);

    // Send last 50 messages to newly connected user
    socket.emit("message:history", this.messages.slice(-50));

    // Broadcast updated online users list to everyone
    this.broadcastOnlineUsers();

    // Handle incoming message
    socket.on("message:send", (data) => this.handleMessage(socket, data));

    // Handle typing indicator
    socket.on("user:typing", (isTyping) => {
      socket.broadcast.emit("user:typing", {
        user: user.name,
        isTyping,
      });
    });

    // Handle disconnect
    socket.on("disconnect", () => this.handleDisconnect(socket));
  }

  handleMessage(socket, data) {
    const user = socket.user;
    if (!data?.text?.trim()) return;

    const message = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      text: data.text.trim(),
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        isPremium: user.isPremium,
      },
      timestamp: new Date().toISOString(),
    };

    this.messages.push(message);
    // Cap at 100 messages in memory
    if (this.messages.length > 100) this.messages.shift();

    // Broadcast to ALL connected clients including sender
    this.io.emit("message:received", message);
  }

  handleDisconnect(socket) {
    const user = this.connectedUsers.get(socket.id);
    this.connectedUsers.delete(socket.id);
    console.log(`❌ Disconnected: ${user?.name} (${socket.id})`);
    this.broadcastOnlineUsers();
  }

  broadcastOnlineUsers() {
    // Build user list — deduplicate by userId (same user, multiple tabs)
    const userMap = new Map();
    for (const user of this.connectedUsers.values()) {
      userMap.set(user.id, {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        isPremium: user.isPremium,
      });
    }
    this.io.emit("users:online", Array.from(userMap.values()));
  }

  /**
   * Called by PaymentController after payment verification.
   * Broadcasts premium upgrade to ALL clients via WebSocket.
   * Frontend listens to "payment:premium_granted" and updates UI instantly.
   */
  notifyPremiumUpgrade(userId) {
    console.log(`👑 Broadcasting premium upgrade for userId: ${userId}`);
    this.io.emit("payment:premium_granted", { userId });
  }

  getMessages() {
    return this.messages;
  }

  getIO() {
    return this.io;
  }
}

// Singleton instance
const socketServiceInstance = new SocketService();

function initializeSocket(httpServer) {
  return socketServiceInstance.initialize(httpServer);
}

function getSocketService() {
  return socketServiceInstance;
}

module.exports = { initializeSocket, getSocketService };
