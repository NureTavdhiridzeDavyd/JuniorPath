const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

const ACCESS_TTL = '15m';
const REFRESH_TTL = '30d';

function signTokens(user) {
  const payload = { sub: user.id, email: user.email };
  const access = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: ACCESS_TTL });
  const refresh = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL });
  return { access, refresh };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, specialization } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'email, password, name required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 chars' });
    }

    const exists = await db.query('SELECT 1 FROM users WHERE email = $1', [email.toLowerCase()]);
    if (exists.rows.length) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (email, password_hash, name, specialization, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, email, name, specialization, avatar_url, created_at`,
      [email.toLowerCase(), hash, name, specialization || null]
    );
    const user = result.rows[0];
    const tokens = signTokens(user);
    return res.status(201).json({ user, ...tokens });
  } catch (err) {
    console.error('register error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password required' });
    }
    const result = await db.query(
      `SELECT id, email, password_hash, name, specialization, avatar_url
       FROM users WHERE email = $1`,
      [email.toLowerCase()]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    await db.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const tokens = signTokens(user);
    delete user.password_hash;
    return res.json({ user, ...tokens });
  } catch (err) {
    console.error('login error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', (req, res) => {
  const { refresh } = req.body;
  if (!refresh) return res.status(400).json({ error: 'refresh token required' });
  try {
    const payload = jwt.verify(refresh, process.env.JWT_REFRESH_SECRET);
    const tokens = signTokens({ id: payload.sub, email: payload.email });
    return res.json(tokens);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

module.exports = router;
