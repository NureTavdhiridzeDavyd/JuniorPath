const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/profile
router.get('/', auth, async (req, res) => {
  try {
    const userRes = await db.query(
      `SELECT id, email, name, specialization, avatar_url, created_at, last_login
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!userRes.rows.length) return res.status(404).json({ error: 'User not found' });
    const user = userRes.rows[0];

    const skillsRes = await db.query(
      `SELECT id, skill_name, proficiency
       FROM user_skills WHERE user_id = $1
       ORDER BY proficiency DESC, skill_name ASC`,
      [req.user.id]
    );

    return res.json({ user, skills: skillsRes.rows });
  } catch (err) {
    console.error('profile get error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// PUT /api/profile  — update name/specialization/avatar
router.put('/', auth, async (req, res) => {
  try {
    const { name, specialization, avatar_url } = req.body;
    const result = await db.query(
      `UPDATE users SET
         name = COALESCE($1, name),
         specialization = COALESCE($2, specialization),
         avatar_url = COALESCE($3, avatar_url)
       WHERE id = $4
       RETURNING id, email, name, specialization, avatar_url`,
      [name || null, specialization || null, avatar_url || null, req.user.id]
    );
    return res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('profile put error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

module.exports = router;
