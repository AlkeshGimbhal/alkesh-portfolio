import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const clientOrigin = process.env.CLIENT_ORIGIN || `http://localhost:${PORT}`;

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false });
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, message: { message: 'Too many contact requests. Please try again later.' } });
app.use('/api', apiLimiter);

const engagementSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'portfolio' },
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });
const Engagement = mongoose.model('Engagement', engagementSchema);

const visitorSchema = new mongoose.Schema({ tokenHash: { type: String, unique: true }, expiresAt: Date }, { timestamps: true });
visitorSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const Visitor = mongoose.model('Visitor', visitorSchema);

const likeSchema = new mongoose.Schema({ tokenHash: { type: String, unique: true } }, { timestamps: true });
const Like = mongoose.model('Like', likeSchema);

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  read: { type: Boolean, default: false }
}, { timestamps: true });
const Message = mongoose.model('Message', messageSchema);

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, default: 'WEB DEVELOPMENT', trim: true },
  description: { type: String, required: true, maxlength: 500 },
  image: { type: String, default: '' },
  github: { type: String, default: '#' },
  live: { type: String, default: '#' },
  technologies: { type: [String], default: [] },
  featured: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });
const Project = mongoose.model('Project', projectSchema);

function tokenHash(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function setVisitorCookie(res) {
  const token = crypto.randomBytes(24).toString('hex');
  res.cookie('portfolio_visitor', token, { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 24 * 60 * 60 * 1000, path: '/' });
  return token;
}
function setLikeCookie(res) {
  const token = crypto.randomBytes(24).toString('hex');
  res.cookie('portfolio_like', token, { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 365 * 24 * 60 * 60 * 1000, path: '/' });
  return token;
}
function clearLikeCookie(res) { res.clearCookie('portfolio_like', { httpOnly: true, sameSite: 'lax', secure: isProduction, path: '/' }); }
function auth(req, res, next) {
  const token = req.cookies.admin_token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);
  if (!token) return res.status(401).json({ message: 'Authentication required.' });
  try { req.admin = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: 'Invalid or expired token.' }); }
}
function validEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

app.get('/api/health', async (_req, res) => res.json({ ok: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', time: new Date().toISOString() }));

app.get('/api/stats', async (_req, res) => {
  const stats = await Engagement.findOneAndUpdate({ key: 'portfolio' }, { $setOnInsert: { key: 'portfolio' } }, { upsert: true, new: true }).lean();
  res.json({ views: stats.views, likes: stats.likes });
});

app.post('/api/track/view', async (req, res) => {
  try {
    let visitor = req.cookies.portfolio_visitor;
    let isNew = false;
    if (!visitor) { visitor = setVisitorCookie(res); isNew = true; }
    const hash = tokenHash(visitor);
    if (isNew || !(await Visitor.exists({ tokenHash: hash }))) {
      await Visitor.create({ tokenHash: hash, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) }).catch(() => {});
      const stats = await Engagement.findOneAndUpdate({ key: 'portfolio' }, { $inc: { views: 1 }, $set: { updatedAt: new Date() } }, { upsert: true, new: true });
      return res.json({ views: stats.views, counted: true });
    }
    const stats = await Engagement.findOne({ key: 'portfolio' }).lean();
    res.json({ views: stats?.views || 0, counted: false });
  } catch { res.status(500).json({ message: 'Unable to track view.' }); }
});

app.post('/api/engagement/like', async (req, res) => {
  try {
    const existingCookie = req.cookies.portfolio_like;
    if (existingCookie) {
      const removed = await Like.findOneAndDelete({ tokenHash: tokenHash(existingCookie) });
      if (removed) {
        const stats = await Engagement.findOneAndUpdate({ key: 'portfolio' }, { $inc: { likes: -1 } }, { upsert: true, new: true });
        clearLikeCookie(res);
        return res.json({ liked: false, likes: Math.max(0, stats.likes) });
      }
      clearLikeCookie(res);
    }
    const token = setLikeCookie(res);
    await Like.create({ tokenHash: tokenHash(token) });
    const stats = await Engagement.findOneAndUpdate({ key: 'portfolio' }, { $inc: { likes: 1 } }, { upsert: true, new: true });
    res.json({ liked: true, likes: Math.max(0, stats.likes) });
  } catch { res.status(500).json({ message: 'Unable to update like.' }); }
});

app.get('/api/projects', async (_req, res) => {
  const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
  res.json(projects);
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message || !validEmail(email)) return res.status(400).json({ message: 'Please provide a valid name, email and message.' });
  await Message.create({ name, email, message });
  res.status(201).json({ message: 'Thanks! Your message has been received.' });
});

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
  if (email.toLowerCase() !== (process.env.ADMIN_EMAIL || '').toLowerCase()) return res.status(401).json({ message: 'Invalid credentials.' });
  const passwordOk = await bcrypt.compare(password, await bcrypt.hash(process.env.ADMIN_PASSWORD || '', 10));
  if (!passwordOk) return res.status(401).json({ message: 'Invalid credentials.' });
  const token = jwt.sign({ email, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('admin_token', token, { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 7 * 24 * 60 * 60 * 1000, path: '/' });
  res.json({ message: 'Login successful.' });
});
app.post('/api/admin/logout', (_req, res) => { res.clearCookie('admin_token', { httpOnly: true, sameSite: 'lax', secure: isProduction, path: '/' }); res.json({ message: 'Logged out.' }); });
app.get('/api/admin/me', auth, (req, res) => res.json({ email: req.admin.email, role: req.admin.role }));

app.get('/api/admin/messages', auth, async (_req, res) => res.json(await Message.find().sort({ createdAt: -1 }).lean()));
app.patch('/api/admin/messages/:id/read', auth, async (req, res) => { const m = await Message.findByIdAndUpdate(req.params.id, { read: true }, { new: true }); if (!m) return res.status(404).json({ message: 'Message not found.' }); res.json(m); });
app.delete('/api/admin/messages/:id', auth, async (req, res) => { await Message.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted.' }); });

app.post('/api/admin/projects', auth, async (req, res) => res.status(201).json(await Project.create(req.body)));
app.put('/api/admin/projects/:id', auth, async (req, res) => { const p = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!p) return res.status(404).json({ message: 'Project not found.' }); res.json(p); });
app.delete('/api/admin/projects/:id', auth, async (req, res) => { await Project.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted.' }); });

app.get('/api/admin/stats', auth, async (_req, res) => {
  const stats = await Engagement.findOne({ key: 'portfolio' }).lean();
  const messages = await Message.countDocuments({ read: false });
  const projects = await Project.countDocuments();
  res.json({ views: stats?.views || 0, likes: stats?.likes || 0, unreadMessages: messages, projects });
});


// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));
// Serve admin static files
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));
// Admin page
app.get('/admin', (_req, res) =>
  res.sendFile(path.join(__dirname, '..', 'admin', 'index.html'))
);
// Frontend fallback
app.get('*splat', (_req, res) =>
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'))
);

app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ message: 'Server error.' }); });

async function start() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.error('Missing required environment variables. Copy .env.example to .env and fill it in.'); process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
  app.listen(PORT, '0.0.0.0', () => console.log(`Portfolio running on http://localhost:${PORT}`));
}
start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
