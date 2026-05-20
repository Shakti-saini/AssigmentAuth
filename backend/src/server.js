require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");

const { initializeSocket } = require("./services/SocketService");
const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const aiRoutes = require("./routes/aiRoutes");
require("./config/passport");

class Server {
  constructor() {
    this.app = express();
    this.httpServer = http.createServer(this.app);
    this.port = process.env.PORT || 5000;
  }

  applyMiddlewares() {
    this.app.use(
      cors({
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
      })
    );
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(
      session({
        secret: process.env.SESSION_SECRET || "secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
          secure: process.env.NODE_ENV === "production",
          httpOnly: true,
          maxAge: 24 * 60 * 60 * 1000,
        },
      })
    );
    this.app.use(passport.initialize());
    this.app.use(passport.session());
  }

  applyRoutes() {
    this.app.get("/health", (req, res) => res.json({ status: "ok" }));
    this.app.use("/auth", authRoutes);
    this.app.use("/api/chat", chatRoutes);
    this.app.use("/api/payment", paymentRoutes);
    this.app.use("/api/ai", aiRoutes);
  }

  initSocket() {
    initializeSocket(this.httpServer);
  }

  start() {
    this.applyMiddlewares();
    this.applyRoutes();
    this.initSocket();

    this.httpServer.listen(this.port, () => {
      console.log(`🚀 Server running on port ${this.port}`);
    });
  }
}

const server = new Server();
server.start();
