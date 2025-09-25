// routes/tasks.js
const express = require('express');
const { validationResult } = require('express-validator');
const router = express.Router();

const auth = require('../middleware/auth');
const Task = require('../models/Task');
const { taskCreateValidation } = require('../utils/validators');

// GET /api/tasks  -> list tasks for logged-in user, optional ?status=done or search?q=...
router.get('/', auth, async (req, res) => {
  try {
    const filter = { user: req.user.id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) filter.title = { $regex: req.query.q, $options: 'i' };

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/tasks  -> create
router.post('/', auth, taskCreateValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, status, dueDate } = req.body;
  try {
    const task = new Task({ user: req.user.id, title, description, status, dueDate });
    await task.save();
    res.status(201).json({ task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/tasks/:id -> get single (must belong to user)
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    res.json({ task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/tasks/:id -> update
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const updates = ['title', 'description', 'status', 'dueDate'].reduce((acc, key) => {
      if (req.body[key] !== undefined) acc[key] = req.body[key];
      return acc;
    }, {});

    Object.assign(task, updates);
    await task.save();
    res.json({ task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/tasks/:id -> delete
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    await task.remove();
    res.json({ msg: 'Task removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
