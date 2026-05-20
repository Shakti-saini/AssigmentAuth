# 🤖 AI Real-Time Chat Application

A full-stack, production-ready AI-powered real-time chat application built with Next.js, Node.js, Socket.IO, Google OAuth, Gemini AI, and Razorpay.

## 🚀 Live URLs

- **Frontend (Vercel):** `https://your-app.vercel.app`
- **Backend (Render):** `https://your-api.onrender.com`

---

## 🏗️ Architecture

```
ai-chat-app/
├── frontend/          # Next.js 14 + TypeScript + Tailwind
│   └── src/
│       ├── app/       # Next.js App Router pages
│       ├── components/
│       │   ├── auth/      # LoginPage
│       │   ├── chat/      # ChatRoom, MessageBubble, MessageInput, AISidebar, OnlineUsers, ChatHeader
│       │   └── payment/   # PaymentModal
│       ├── lib/       # auth.ts, api.ts, socket.ts
│       └── types/     # TypeScript interfaces
└── backend/           # Node.js + Express + Socket.IO
    └── src/
        ├── config/    # passport.js
        ├── controllers/  # AuthController, PaymentController, AIController
        ├── middleware/   # authMiddleware.js
        ├── routes/    # authRoutes, chatRoutes, paymentRoutes, aiRoutes
        ├── services/  # SocketService, GeminiService, PaymentService
        └── server.js
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Real-time | Socket.IO (WebSocket) |
| Auth | Google OAuth 2.0 + JWT |
| AI | Google Gemini API (gemini-1.5-flash) |
| Payment | Razorpay |
| Deploy Frontend | Vercel |
| Deploy Backend | Render |

---

## 🔑 Features

- ✅ **Google OAuth Login** — Secure sign-in with Google
- ✅ **Real-Time Chat** — WebSocket-based single chat room for all users
- ✅ **AI Reply Suggestions** — Gemini AI suggests 3 contextual replies
- ✅ **AI Chat Summary** — Premium: Summarize full chat with Gemini
- ✅ **Razorpay Payment** — Create order → Checkout → Verify on backend
- ✅ **Instant Premium Unlock** — WebSocket notifies UI immediately after payment
- ✅ **Typing Indicators** — Real-time typing broadcast
- ✅ **Online Users List** — Live list of connected users
- ✅ **Premium Badge** — 👑 Crown badge for premium users
- ✅ **Class-based Architecture** — All services use class-based structure
- ✅ **Async/Await** — All async operations use async/await

---

## 🛠️ Local Setup

### Prerequisites

- Node.js >= 18
- npm or yarn
- Google Cloud Console account (for OAuth + Gemini)
- Razorpay account

---

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ai-chat-app.git
cd ai-chat-app
```

---

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:3000

# Google OAuth (from Google Cloud Console → APIs & Services → Credentials)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# JWT
JWT_SECRET=any_long_random_string_here

# Session
SESSION_SECRET=any_other_random_string

# Gemini (from https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key

# Razorpay (from https://dashboard.razorpay.com → Settings → API Keys)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Price in paise (49900 = ₹499)
PREMIUM_AMOUNT=49900
```

Start backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
```

Start frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

---

## 📡 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/auth/google` | Redirect to Google OAuth |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/me` | Get current user (JWT required) |

### Chat
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/chat/messages` | Get last 50 messages |

### AI
| Method | Route | Auth |
|--------|-------|------|
| POST | `/api/ai/suggest-reply` | All users |
| GET | `/api/ai/summarize` | Premium only |

### Payment
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify payment + grant premium |

---

## 🔌 Socket.IO Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `message:send` | `{ text }` | Send a chat message |
| `user:typing` | `boolean` | Typing status |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `message:history` | `Message[]` | Last 50 messages on connect |
| `message:received` | `Message` | New message broadcast |
| `users:online` | `User[]` | Online users list |
| `user:typing` | `{ user, isTyping }` | Typing indicator |
| `payment:premium_granted` | `{ userId }` | Instant premium unlock |

---

## 🌐 Deployment

### Backend → Render

1. Push code to GitHub
2. Create new **Web Service** on Render
3. Set **Build Command:** `npm install`
4. Set **Start Command:** `node src/server.js`
5. Add all environment variables from `.env`
6. Update `GOOGLE_CALLBACK_URL` to: `https://your-api.onrender.com/auth/google/callback`
7. Update `CLIENT_URL` to: `https://your-app.vercel.app`

### Frontend → Vercel

1. Import GitHub repo on Vercel
2. Set **Root Directory** to `frontend`
3. Add environment variables:
   - `NEXT_PUBLIC_BACKEND_URL=https://your-api.onrender.com`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxx`
4. Deploy!

### WebSockets on Production

Socket.IO uses polling fallback automatically — works on both Render and Vercel without extra config.

In `SocketService.js`, transports are set to `["websocket", "polling"]` which ensures Render's WebSocket support works, and polling is used as fallback.

---

## 📁 Google Cloud Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project
3. Enable **Google+ API** and **Google OAuth**
4. Go to **Credentials → Create OAuth 2.0 Client ID**
5. Set Authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback` (dev)
   - `https://your-api.onrender.com/auth/google/callback` (prod)
6. Copy Client ID and Secret to `.env`

---

## 👨‍💻 Code Standards

- **Class-based structure** for all services, controllers, and utilities
- **Async/await** for all asynchronous operations
- **Clean separation of concerns**: routes → controllers → services
- **JWT authentication** for all protected API routes
- **Socket.IO auth middleware** validates JWT on every WS connection

---

## 📞 Support

For setup issues, check the `/health` endpoint on your backend first:
```
GET https://your-api.onrender.com/health
→ { "status": "ok" }
```
