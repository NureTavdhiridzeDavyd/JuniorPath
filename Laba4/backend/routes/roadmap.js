const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const auth = require('../middleware/auth');
const SPECIALIZATIONS = require('../data/specializations');

const router = express.Router();

function getSpec(name) {
  if (!name) return null;
  // try exact, then case-insensitive lookup
  if (SPECIALIZATIONS[name]) return { key: name, ...SPECIALIZATIONS[name] };
  const k = Object.keys(SPECIALIZATIONS).find(
    (key) => key.toLowerCase() === String(name).toLowerCase()
  );
  return k ? { key: k, ...SPECIALIZATIONS[k] } : null;
}

// GET /api/roadmap/skill-gap  — heat-map data for current user
router.get('/skill-gap', auth, async (req, res) => {
  try {
    const userRes = await db.query(
      'SELECT specialization FROM users WHERE id = $1',
      [req.user.id]
    );
    const specName = userRes.rows[0]?.specialization;
    const spec = getSpec(specName);
    if (!spec) {
      return res.status(400).json({ error: 'User specialization is not set or unknown' });
    }

    const skillsRes = await db.query(
      'SELECT skill_name, proficiency FROM user_skills WHERE user_id = $1',
      [req.user.id]
    );
    const userSkillMap = new Map();
    for (const s of skillsRes.rows) {
      userSkillMap.set(s.skill_name.toLowerCase(), s.proficiency);
    }

    const gap = spec.requiredSkills.map((name) => {
      const prof = userSkillMap.get(name.toLowerCase()) ?? 0;
      let status = 'missing';
      if (prof >= 70) status = 'have';
      else if (prof >= 30) status = 'partial';
      return { skill: name, proficiency: prof, status };
    });

    const have = gap.filter((g) => g.status === 'have').length;
    const total = gap.length;
    const matchPercent = Math.round((have / total) * 100);

    return res.json({
      specialization: spec.key,
      matchPercent,
      gap,
    });
  } catch (err) {
    console.error('skill-gap error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// POST /api/roadmap/generate  — create/replace user's roadmap
router.post('/generate', auth, async (req, res) => {
  const client = await db.pool.connect();
  try {
    const userRes = await client.query(
      'SELECT specialization FROM users WHERE id = $1',
      [req.user.id]
    );
    const specName = userRes.rows[0]?.specialization;
    const spec = getSpec(specName);
    if (!spec) {
      return res.status(400).json({ error: 'User specialization is not set or unknown' });
    }

    await client.query('BEGIN');

    // delete previous roadmap (steps cascade if FK is set; otherwise delete manually)
    const oldRoadmaps = await client.query(
      'SELECT id FROM roadmaps WHERE user_id = $1',
      [req.user.id]
    );
    for (const r of oldRoadmaps.rows) {
      await client.query('DELETE FROM roadmap_steps WHERE roadmap_id = $1', [r.id]);
    }
    await client.query('DELETE FROM roadmaps WHERE user_id = $1', [req.user.id]);

    const rmIns = await client.query(
      `INSERT INTO roadmaps (user_id, specialization, generated_at, completion_percent)
       VALUES ($1, $2, NOW(), 0)
       RETURNING id, specialization, generated_at, completion_percent`,
      [req.user.id, spec.key]
    );
    const roadmap = rmIns.rows[0];

    let order = 0;
    const insertedSteps = [];
    for (const step of spec.roadmap) {
      order += 1;
      const stIns = await client.query(
        `INSERT INTO roadmap_steps
           (roadmap_id, title, description, priority, order_index, is_completed, resources)
         VALUES ($1, $2, $3, $4, $5, false, $6::jsonb)
         RETURNING id, title, description, priority, order_index, is_completed, resources`,
        [
          roadmap.id,
          step.title,
          step.description || '',
          step.priority,
          order,
          JSON.stringify(step.resources || []),
        ]
      );
      insertedSteps.push(stIns.rows[0]);
    }

    await client.query('COMMIT');

    return res.json({ roadmap, steps: insertedSteps });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('roadmap generate error', err);
    return res.status(500).json({ error: 'Internal error' });
  } finally {
    client.release();
  }
});

// GET /api/roadmap  — current roadmap with steps
router.get('/', auth, async (req, res) => {
  try {
    const rmRes = await db.query(
      `SELECT id, specialization, generated_at, completion_percent
       FROM roadmaps WHERE user_id = $1
       ORDER BY generated_at DESC LIMIT 1`,
      [req.user.id]
    );
    if (!rmRes.rows.length) return res.json({ roadmap: null, steps: [] });
    const roadmap = rmRes.rows[0];

    const stepsRes = await db.query(
      `SELECT id, title, description, priority, order_index, is_completed, resources
       FROM roadmap_steps WHERE roadmap_id = $1
       ORDER BY order_index ASC`,
      [roadmap.id]
    );
    return res.json({ roadmap, steps: stepsRes.rows });
  } catch (err) {
    console.error('roadmap get error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// PATCH /api/roadmap/steps/:id  — toggle completion
router.patch('/steps/:id', auth, async (req, res) => {
  try {
    const stepId = parseInt(req.params.id, 10);
    const { is_completed } = req.body;

    // verify the step belongs to the user
    const own = await db.query(
      `SELECT s.id, s.roadmap_id FROM roadmap_steps s
       JOIN roadmaps r ON r.id = s.roadmap_id
       WHERE s.id = $1 AND r.user_id = $2`,
      [stepId, req.user.id]
    );
    if (!own.rows.length) return res.status(404).json({ error: 'Step not found' });

    const upd = await db.query(
      `UPDATE roadmap_steps SET is_completed = $1 WHERE id = $2
       RETURNING id, title, is_completed, order_index, priority`,
      [!!is_completed, stepId]
    );

    // recompute completion percent
    const stat = await db.query(
      `SELECT
         COUNT(*) FILTER (WHERE is_completed)::int AS done,
         COUNT(*)::int AS total
       FROM roadmap_steps WHERE roadmap_id = $1`,
      [own.rows[0].roadmap_id]
    );
    const { done, total } = stat.rows[0];
    const pct = total ? Math.round((done / total) * 100) : 0;
    await db.query(
      `UPDATE roadmaps SET completion_percent = $1 WHERE id = $2`,
      [pct, own.rows[0].roadmap_id]
    );

    return res.json({ step: upd.rows[0], completion_percent: pct });
  } catch (err) {
    console.error('roadmap step patch error', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

// GET /api/roadmap/specializations  — list available specs (frontend dropdown)
router.get('/specializations', (req, res) => {
  return res.json({
    specializations: Object.keys(SPECIALIZATIONS),
  });
});

module.exports = router;
