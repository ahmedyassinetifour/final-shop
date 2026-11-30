import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import { adminCategoryRoutes, publicCategoryRoutes } from './routes/category.routes.js';
import { errorHandler, notFound } from './middleware/errors.js';

const app = express();
// Behind a hosting proxy (Render sets RENDER), use the visitor's IP for rate limits instead of the proxy's.
const proxyHops = process.env.TRUST_PROXY ?? (process.env.RENDER ? '1' : '');
if (proxyHops) app.set('trust proxy', Number(proxyHops));
app.use(helmet());
// FRONTEND_ORIGIN may list several comma-separated origins (e.g. local dev and GitHub Pages).
app.use(cors({ origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean) }));
app.use(express.json({ limit: '1mb' }));
const storefrontLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many store requests. Please wait before trying again.' } });
const panelLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: 'draft-7', legacyHeaders: false, keyGenerator: (req) => req.panelRateUser, message: { error: 'Too many control panel requests. Please wait before trying again.' } });
app.use((req, res, next) => {
  // Readiness checks do not consume the store's catalog allowance.
  if (req.path === '/api/health' && req.method === 'GET') return next();
  const panelRoute = req.path.startsWith('/api/admin/') || /^\/api\/products(?:\/|$)/.test(req.path);
  const authorization = req.get('authorization') || '';
  if (panelRoute && authorization.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(authorization.slice(7).trim(), process.env.JWT_SECRET);
      if (typeof payload === 'object' && typeof payload.sub === 'string' && payload.sub) {
        req.panelRateUser = payload.sub;
        return panelLimit(req, res, next);
      }
    } catch { /* Invalid tokens still consume the public IP allowance. */ }
  }
  return storefrontLimit(req, res, next);
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/categories', publicCategoryRoutes);
app.use('/api/admin/categories', adminCategoryRoutes);
app.use('/api/products', productRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
