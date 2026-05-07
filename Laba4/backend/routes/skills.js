const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/skills  — catalog of reference skills (skills table)
router.get('/catalog', async (req, res) => {
  try {
    const r = await db.query(`SELECT id, name, category FROM skills ORDER BY category, name`);
    return res.json({ skills: r.rows });
  } catch (err) {
    console.error('skills catalog error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// GET /api/skills/me
router.get('/me', auth, async (req, res) => {
  try {
    const r = await db.query(
      `SELECT id, skill_name, proficiency FROM user_skills WHERE user_id = $1 ORDER BY proficiency DESC`,
      [req.user.id]
    );
    return res.json({ skills: r.rows });
  } catch (err) {
    console.error('skills me error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// POST /api/skills  — add or upsert a skill on user's profile
router.post('/', auth, async (req, res) => {
  try {
    const { skill_name, proficiency } = req.body;
    if (!skill_name) return res.status(400).json({ error: 'skill_name required' });
    const prof = Math.max(0, Math.min(100, parseInt(proficiency, 10) || 0));

    const existing = await db.query(
      `SELECT id FROM user_skills WHERE user_id = $1 AND lower(skill_name) = lower($2)`,
      [req.user.id, skill_name]
    );
    if (existing.rows.length) {
      const upd = await db.query(
        `UPDATE user_skills SET proficiency = $1 WHERE id = $2
         RETURNING id, skill_name, proficiency`,
        [prof, existing.rows[0].id]
      );
      return res.json({ skill: upd.rows[0] });
    }

    const ins = await db.query(
      `INSERT INTO user_skills (user_id, skill_name, proficiency)
       VALUES ($1, $2, $3)
       RETURNING id, skill_name, proficiency`,
      [req.user.id, skill_name.trim(), prof]
    );
    return res.status(201).json({ skill: ins.rows[0] });
  } catch (err) {
    console.error('skills post error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// PUT /api/skills/:id  — update proficiency
router.put('/:id', auth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const prof = Math.max(0, Math.min(100, parseInt(req.body.proficiency, 10) || 0));
    const r = await db.query(
      `UPDATE user_skills SET proficiency = $1 WHERE id = $2 AND user_id = $3
       RETURNING id, skill_name, proficiency`,
      [prof, id, req.user.id]
    );
    if (!r.rows.length) return res.status(404).json({ error: 'Skill not found' });
    return res.json({ skill: r.rows[0] });
  } catch (err) {
    console.error('skills put error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// DELETE /api/skills/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const r = await db.query(
      `DELETE FROM user_skills WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, req.user.id]
    );
    if (!r.rows.length) return res.status(404).json({ error: 'Skill not found' });
    return res.json({ ok: true });
  } catch (err) {
    console.error('skills delete error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

module.exports = router;
