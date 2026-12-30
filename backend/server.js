import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';

const PORT = Number(process.env.PORT || 4000);
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const JWT_SECRET = process.env.JWT_SECRET;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const BUCKET = 'planner-photos';

const missingEnv = [];
if (!SUPABASE_URL) missingEnv.push('SUPABASE_URL');
if (!SUPABASE_SERVICE_ROLE_KEY) missingEnv.push('SUPABASE_SERVICE_ROLE_KEY');
if (!JWT_SECRET) missingEnv.push('JWT_SECRET');

// Admin client (bypass RLS secara aman di server, selalu filter by req.user.id)
const admin = missingEnv.length === 0
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;

// Client untuk verifikasi password saat login
const authClient = missingEnv.length === 0
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;

const app = express();
app.use(cors({ origin: FRONTEND_ORIGIN.split(',').map(s => s.trim()), credentials: true }));
app.use(express.json({ limit: '5mb' }));

// Jangan crash fungsi serverless kalau env kurang — kirim pesan JSON yang jelas
app.use((req, res, next) => {
  if (req.path === '/api/health') return next();
  if (missingEnv.length > 0) {
    return res.status(500).json({
      error: `Environment variable belum lengkap di server: ${missingEnv.join(', ')}`
    });
  }
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Buat JWT 7 hari (1 minggu)
const signToken = user =>
  jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

// Middleware auth
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: 'Sesi login sudah berakhir. Silakan masuk kembali.' });
  }
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'plannera-backend' });
});

// REGISTER — tanpa konfirmasi email!
app.post('/api/auth/register', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Email tidak valid.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password minimal 6 karakter.' });
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  const user = { id: data.user.id, email: data.user.email };
  return res.status(201).json({ token: signToken(user), user });
});

// LOGIN — JWT berlaku 7 hari
app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password wajib diisi.' });
  }

  const { data, error } = await authClient.auth.signInWithPassword({ email, password });
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Email atau password salah.' });
  }

  const user = { id: data.user.id, email: data.user.email };
  return res.json({ token: signToken(user), user });
});

// Cek session saat ini
app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// GET semua dokumen user
app.get('/api/docs', requireAuth, async (req, res) => {
  const { data, error } = await admin
    .from('planner_docs')
    .select('doc_id, data, updated_at')
    .eq('user_id', req.user.id);

  if (error) return res.status(500).json({ error: error.message });
  const docs = {};
  for (const row of data || []) {
    docs[row.doc_id] = row.data;
  }
  res.json({ docs });
});

// PUT / UPSERT 1 dokumen
app.put('/api/docs/:docId', requireAuth, async (req, res) => {
  const docId = String(req.params.docId || '');
  if (!/^[\w.-]+$/.test(docId)) {
    return res.status(400).json({ error: 'docId tidak valid.' });
  }
  const payload = req.body?.data ?? {};
  const { error } = await admin.from('planner_docs').upsert({
    user_id: req.user.id,
    doc_id: docId,
    data: payload,
    updated_at: new Date().toISOString()
  });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

// LIST foto & signed URLs
app.get('/api/photos', requireAuth, async (req, res) => {
  const { data: files, error } = await admin.storage
    .from(BUCKET)
    .list(req.user.id, { limit: 200 });

  if (error) return res.status(500).json({ error: error.message });
  const urls = {};
  await Promise.all((files || []).map(async f => {
    const { data } = await admin.storage
      .from(BUCKET)
      .createSignedUrl(`${req.user.id}/${f.name}`, 3600);
    if (data?.signedUrl) urls[f.name] = data.signedUrl;
  }));
  res.json({ urls });
});

// UPLOAD foto
app.post('/api/photos', requireAuth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File tidak ditemukan.' });
  const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const path = `${req.user.id}/${id}`;

  const { error } = await admin.storage
    .from(BUCKET)
    .upload(path, req.file.buffer, {
      contentType: req.file.mimetype || 'image/jpeg',
      upsert: true
    });

  if (error) return res.status(500).json({ error: error.message });
  const { data } = await admin.storage.from(BUCKET).createSignedUrl(path, 3600);
  res.status(201).json({ id, url: data?.signedUrl || '' });
});

// DELETE foto
app.delete('/api/photos/:id', requireAuth, async (req, res) => {
  const id = String(req.params.id || '');
  if (!/^[\w.-]+$/.test(id)) return res.status(400).json({ error: 'ID foto tidak valid.' });
  await admin.storage.from(BUCKET).remove([`${req.user.id}/${id}`]);
  res.json({ ok: true });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`✅ Planner 2027 backend jalan di http://localhost:${PORT}`);
  });
}

export default app;
