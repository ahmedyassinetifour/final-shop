# Fanuna Shop

## Student

Ahmed Yassine Tifour

## Application description

A full-stack handmade-products store combining the existing Fanuna React storefront and Express API. The storefront keeps its original design, cart, wishlist, coupons, filters, and theme switcher. Products are retrieved from MongoDB through the API. Signed-in users manage products and categories through a control panel adapted from the original Fanuna Angular panel.

This repository includes both applications. The previous standalone frontend and backend projects are kept separately. The backend is reused with separate rate-limit allowances for the storefront and authenticated control panel.

## Live demo

- **Website:** https://ahmedyassinetifour.github.io/final-shop/
- **API:** https://fanuna-api.onrender.com/api (health check: `/api/health`)
- **Control panel:** https://ahmedyassinetifour.github.io/final-shop/cpanel/products
- **Demo login:** `admin@test.com` / `Admin2026@`

The API runs on Render's free plan and sleeps after about 15 minutes without traffic, so the first request after a pause can take 30–60 seconds.

## Deployment

- **API (Render):** `render.yaml` defines the `fanuna-api` web service (root `backend`, `npm ci`, `npm start`, health check `/api/health`). Set `MONGODB_URI`, `FRONTEND_ORIGIN`, and `GOOGLE_CLIENT_ID` in Render; `JWT_SECRET` is generated. `FRONTEND_ORIGIN` accepts comma-separated origins, for example `https://ahmedyassinetifour.github.io,http://localhost:5173`. MongoDB Atlas Network Access must allow `0.0.0.0/0` because Render has no fixed outbound IP.
- **Website (GitHub Pages):** `.github/workflows/pages.yml` builds `frontend` on every push to `main` and publishes it under `/final-shop/`. In the repository settings, set **Pages → Source** to **GitHub Actions**. Production builds use the Render API; local development (`npm run dev:frontend`) uses `http://localhost:3000/api`. `VITE_API_URL` overrides either.

## Technologies

- React 18, TypeScript/TSX, Vite, Tailwind CSS, and Lucide React
- Redux Toolkit and React Redux for cart, favorites, and authentication
- Fetch API for frontend/backend communication
- Node.js, Express, MongoDB, and Mongoose
- bcryptjs, JSON Web Tokens, Helmet, CORS, and express-rate-limit
- Existing Google token verification remains available in the API; the React login uses email/password and the API JWT

## Project structure

```text
frontend/
  src/
    components/       Product grid, cart drawer, accessible modal
    pages/            Authentication, contact, information pages
      admin/          Control panel and product/category forms
    lib/              API requests and formatting
    store/            Redux cart and authentication state
    App.tsx           Storefront and navigation
backend/
  src/
    config/           MongoDB connection
    controllers/      Authentication, products, categories
    middleware/       Authentication and errors
    models/           Mongoose models
    routes/           Express routes
    scripts/          Sample-data seed
postman/              Importable API collection and environment template
```

## Installation and running

Requirements: Node.js 18 or newer, npm, and a reachable MongoDB database.

From the repository root:

```bash
npm run install:all
```

Copy `backend/.env.example` to `backend/.env` and set the values below. Copy `frontend/.env.example` to `frontend/.env` if you need to change the API URL.

Run these commands in two terminals, from the repository root:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Open `http://localhost:5173`. The API defaults to `http://localhost:3000/api`. Keep Vite on port 5173 or update `FRONTEND_ORIGIN` to match its actual origin. For sample products and categories, run `npm run seed` once after configuring MongoDB. The seed updates the sample records, so use a separate database if you want to keep another project's data isolated.

For a frontend production build:

```bash
npm run build
```

Create an account at `/signup`, then sign in at `/login` to access the control panel. Both the frontend and backend run locally using the commands above.

## MongoDB and environment variables

In MongoDB Atlas, create a database user and permit your development IP in the network access list. Use the connection URI for that database user, including a database name such as `fanuna_shop`. You can choose another database name for this independent project. Encode special characters in the URI password.

| Location | Variable | Purpose |
|---|---|---|
| Backend | `PORT` | API port, default 3000 |
| Backend | `MONGODB_URI` | MongoDB connection string including database name |
| Backend | `JWT_SECRET` | Long random signing secret |
| Backend | `JWT_EXPIRES_IN` | Token lifetime, default `1d` |
| Backend | `FRONTEND_ORIGIN` | Allowed frontend origin, default `http://localhost:5173` |
| Backend | `GOOGLE_CLIENT_ID` | Optional audience for the existing Google token verification |
| Frontend | `VITE_API_URL` | API URL, default `http://localhost:3000/api` |

Vite variables are public browser configuration. Keep database credentials and JWT secrets only in the backend `.env`. Environment files, dependencies, and build output are ignored by Git. Templates contain placeholders only.

## Database models

- **User:** name, unique normalized email, password hash, timestamps. Passwords are hashed with bcrypt and hashes are excluded from responses.
- **Product:** name, description, price, previous price, category reference, image URL, image URL array, stock, featured flag, timestamps. MongoDB string IDs are used throughout React, Redux, cart, wishlist, and product routes.
- **Category:** unique name, description, active flag, sort order, timestamps. Removing a category unlinks its products without deleting them.

## API endpoints and access

Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Server health |
| POST | `/api/auth/register` | Public | Register account |
| POST | `/api/auth/login` | Public | Obtain JWT |
| GET | `/api/products` | Public | Catalog |
| GET | `/api/products/:id` | Public | Product details |
| POST | `/api/products` | Authenticated | Create product |
| PUT | `/api/products/:id` | Authenticated | Update product |
| DELETE | `/api/products/:id` | Authenticated | Delete product |
| GET | `/api/categories` | Public | Active categories |
| GET | `/api/admin/categories` | Authenticated | Categories with product counts |
| GET | `/api/admin/categories/:id` | Authenticated | Category details |
| POST | `/api/admin/categories` | Authenticated | Create category |
| PUT | `/api/admin/categories/:id` | Authenticated | Update category |
| DELETE | `/api/admin/categories/:id` | Authenticated | Delete category and unlink products |

The API allows any authenticated account to manage products and categories; it has no separate administrator roles. React follows that access model. Public requests are limited to 100 per 15 minutes per IP. Product/category requests carrying a verified application JWT use a separate control-panel allowance of 600 per 15 minutes per account. Invalid tokens cannot obtain that allowance. Login retains its separate limit of five attempts per 15 minutes per IP, and readiness checks do not consume the catalog quota. The storefront reuses its catalog for 15 seconds during navigation; returning from the control panel or explicitly retrying refreshes it. Switching browser tabs or minimizing/restoring the window does not reload the catalog.

## JWT authentication

Registration validates the account and stores a bcrypt password hash. The frontend then calls login, which checks the password and returns a signed JWT and public user data. Redux holds the session and synchronizes it to session storage for page refreshes within the tab. Protected requests attach the JWT. Sign out clears the session. Expired tokens and protected API responses with HTTP 401 return the user to sign in; backend verification remains the authority for access.

## Main frontend features

- Existing responsive storefront, product details, search, categories, sorting, sales, wishlist, cart quantities, coupons, and dark/light mode
- Live product catalog with loading, error, retry, and missing-product states
- Login and account creation with input validation and show/hide password
- Protected control panel with responsive sidebar, profile/logout menu, and theme control
- Product creation, editing, deletion confirmation, image URL previews, stock, featured products, and categories
- Category creation, editing, active status, sort order, product counts, and deletion confirmation
- Modal keyboard focus, Escape dismissal, busy states, and server validation messages

The cart and wishlist stay in this browser. Coupons are calculated locally. Contact keeps its existing client validation; orders, payments, contact-message storage, and file uploads are outside the API's scope. Product images use HTTP/HTTPS URLs.

## Verification and screenshots

Import both files in `postman/`, select **Fanuna Local API**, set a test password, and start the backend. Each endpoint has one editable request; change its body, ID, or authorization to exercise the cases described in its documentation.

For the full application: create an account, sign out/in, open the control panel, create a category and product, edit them, confirm storefront changes after returning to the store, and delete the temporary data. Check the mobile sidebar, theme, invalid inputs, missing/expired credentials, unavailable API, and retry. Take screenshots of the final application and API/authentication results for submission. Avoid including credentials or live tokens in screenshots.
