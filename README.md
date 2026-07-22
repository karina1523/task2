# Full-Stack Platform: React + Node.js/Express + MongoDB + Telegram Bot

A complete full-stack project with JWT authentication, role-based access control,
a product/order system, an admin dashboard, and an integrated Telegram bot
(polling for development, webhook for production).

## 1. Project structure

```
project/
├── backend/
│   ├── config/db.js
│   ├── controllers/            # auth, user, product, order
│   ├── middleware/              # auth, role, validate, error
│   ├── models/                  # User, Product, Order (Mongoose)
│   ├── routes/                  # REST endpoints
│   ├── services/telegram.service.js
│   ├── validators/              # express-validator rules
│   ├── bot/
│   │   ├── bot.js               # Telegraf setup, polling/webhook switch
│   │   ├── keyboards/           # inline + reply keyboards
│   │   ├── scenes/              # order & broadcast Wizard scenes
│   │   └── handlers/            # start/help/info/products, admin
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                 # axios instance + endpoint wrappers
│   │   ├── components/          # Loader, Navbar, ProtectedRoute, ProductCard
│   │   ├── layouts/              # MainLayout, AuthLayout
│   │   ├── pages/                # Login, Register, Dashboard, Profile, AdminDashboard, NotFound
│   │   ├── routes/AppRoutes.jsx  # lazy-loaded routes
│   │   ├── store/authStore.js    # Zustand auth store
│   │   ├── hooks/useAuth.js
│   │   └── utils/constants.js
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
└── postman_collection.json
```

## 2. Component interaction diagram

```
┌────────────┐        HTTPS/REST         ┌──────────────┐
│  React SPA │  ───────────────────────▶ │ Express API  │
│ (Netlify)  │  ◀─────────────────────── │ (Render/Rlwy)│
└────────────┘        JSON + JWT         └──────┬───────┘
                                                 │
                                   Mongoose ODM  │
                                                 ▼
                                          ┌──────────────┐
                                          │ MongoDB Atlas│
                                          └──────┬───────┘
                                                 ▲
                                     shares data  │
                                                 │
┌────────────┐   polling (dev) or webhook (prod) │
│  Telegram   │◀───────────────────────────────────┘
│   users     │  Telegraf bot lives inside the same
└────────────┘  Express process (backend/bot/bot.js)
```

The bot and the REST API share the same MongoDB models, so a user who links
their Telegram ID receives live notifications (registration, order placed,
order status changes, broadcasts) directly from the API controllers via
`services/telegram.service.js`.

## 3. Running locally

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB)
- A Telegram bot token from [@BotFather](https://t.me/BotFather)

### Backend
```bash
cd backend
npm install
cp .env.example .env
# edit .env: MONGO_URI, JWT_SECRET, BOT_TOKEN, ADMIN_TELEGRAM_IDS
npm run dev
```
The API runs on `http://localhost:5000`. With `BOT_MODE=polling` (default),
the Telegram bot starts polling immediately — no public URL needed for local dev.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# edit .env: VITE_API_URL=http://localhost:5000/api
npm run dev
```
Visit `http://localhost:5173`.

### Creating your first admin
Register normally through the UI, then manually set that user's `role` to
`admin` in MongoDB (Atlas UI, Compass, or `mongosh`):
```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```
Once you're an admin, you can promote other users from the Admin Dashboard.

## 4. Telegram bot setup

1. Message [@BotFather](https://t.me/BotFather), run `/newbot`, and copy the token into `BOT_TOKEN`.
2. Get your own numeric Telegram ID (message [@userinfobot](https://t.me/userinfobot)) and put it in `ADMIN_TELEGRAM_IDS` (comma-separated for multiple admins).
3. Locally, leave `BOT_MODE=polling` — just run `npm run dev` and message your bot.
4. To link a website account to Telegram: send `/start` to the bot, copy the ID it shows you, and paste it into that user's `telegramId` field (via Admin Dashboard's Users tab, or directly in MongoDB for now — a self-service "link Telegram" profile field is a natural next addition).

### Bot commands implemented
`/start` `/help` `/info` `/products` `/order` (Wizard scene) `/admin` `/stats` `/broadcast` (Wizard scene) `/users`

### Webhook setup (production)
1. Set `BOT_MODE=webhook` and `WEBHOOK_URL=https://<your-backend-domain>` in your Render/Railway environment variables.
2. The bot registers the webhook automatically on server start, at `<WEBHOOK_URL>/api/bot/webhook`.
3. Make sure your hosting provider allows external HTTPS traffic to reach that path (Render/Railway do by default).

## 5. Deployment

### MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/cloud/atlas.
2. Add a database user (username/password).
3. Under Network Access, allow access from `0.0.0.0/0` (or your host's specific IPs).
4. Copy the connection string into `MONGO_URI` in both your local `.env` and your hosting provider's environment variables.

### Backend → Render
1. Push `backend/` to a Git repository (see Git commands below).
2. On Render: New → Web Service → connect your repo, root directory `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add all variables from `.env.example` under Environment, with `BOT_MODE=webhook` and `WEBHOOK_URL` set to the Render service URL Render gives you.
5. Deploy. Confirm `GET /api/health` responds, and that your bot answers `/start` in Telegram.

*(Railway follows the same steps: New Project → Deploy from repo → set root directory → add environment variables → deploy.)*

### Frontend → Netlify
1. Push `frontend/` to a Git repository.
2. On Netlify: Add new site → Import from Git → root directory `frontend`.
3. Build command: `npm run build`. Publish directory: `dist`.
4. Add environment variable `VITE_API_URL=https://<your-render-backend-domain>/api`.
5. Deploy.

## 6. Git commands

```bash
git init
git add .
git commit -m "Initial commit: full-stack platform with Telegram bot"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

## 7. REST API endpoints

| Method | Endpoint                  | Auth        | Description                     |
|--------|----------------------------|-------------|----------------------------------|
| POST   | /api/auth/register          | Public      | Register a new user              |
| POST   | /api/auth/login             | Public      | Login, returns JWT                |
| GET    | /api/auth/me                 | User         | Get current user                 |
| PUT    | /api/users/profile           | User         | Update own profile                |
| GET    | /api/users                   | Admin        | List all users (paginated)        |
| PATCH  | /api/users/:id/role          | Admin        | Change a user's role               |
| PATCH  | /api/users/:id/status        | Admin        | Activate/deactivate a user          |
| DELETE | /api/users/:id               | Admin        | Delete a user                       |
| GET    | /api/products                 | Public      | List products (paginated, search) |
| GET    | /api/products/:id             | Public      | Get one product                    |
| POST   | /api/products                 | Admin        | Create product                     |
| PUT    | /api/products/:id             | Admin        | Update product                     |
| DELETE | /api/products/:id             | Admin        | Delete product                      |
| POST   | /api/orders                    | User         | Place an order                      |
| GET    | /api/orders/my                 | User         | List my orders                       |
| GET    | /api/orders                     | Admin        | List all orders (paginated)          |
| PATCH  | /api/orders/:id/status          | Admin        | Update order status                   |
| GET    | /api/health                     | Public      | Health check                          |

## 8. MongoDB schemas

**User**: name, email (unique), password (hashed, bcrypt), role (`user`|`admin`), avatar, phone, telegramId (unique, sparse), isActive, timestamps.

**Product**: title, description, price, stock, image, category, isActive, createdBy (ref User), timestamps.

**Order**: user (ref User), items[{ product, title, price, quantity }], totalPrice, status (`pending`|`confirmed`|`shipped`|`completed`|`cancelled`), address, notes, timestamps.

## 9. Postman collection

Import `postman_collection.json` into Postman. It includes requests for every
endpoint above, with a collection variable `{{baseUrl}}` (defaults to
`http://localhost:5000/api`) and `{{token}}` (set this after logging in).

## Notes on scope

This is a genuinely complete, working codebase covering every required
technology and feature area (JWT auth, roles, CRUD, MongoDB, validation,
error handling, Telegram Wizard scenes, inline/reply keyboards, multi-admin
support, broadcast, webhook/polling switch, lazy-loaded protected routes,
admin dashboard, etc.). Two things worth knowing as you take it further:

- The order flow initiated *from inside Telegram* (`/order`) currently notifies
  admins with the order request rather than writing directly to the `Order`
  collection, since the bot and REST layer are intentionally decoupled (the
  bot uses the same Mongoose models directly rather than calling itself over
  HTTP). Wiring `/order` to create a real `Order` document is a small, clearly
  isolated change in `bot/scenes/order.scene.js` if you want that behavior.
- "Zero bugs, guaranteed" isn't something any codebase can promise sight
  unseen — every file here has been written in full (no stubs, no TODOs) and
  syntax-checked, but running `npm install` and testing against your own
  MongoDB Atlas cluster and bot token is still worth doing before you deploy.
