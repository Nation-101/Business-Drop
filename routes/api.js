const express = require('express');
const router  = express.Router();

// In-memory store — swap for a database when you want persistence
let submissions = [];
let nextId      = 1;

// GET /api/challenges — return all submissions
router.get('/challenges', (req, res) => {
  res.json({ success: true, data: submissions });
});

// POST /api/challenges — add a new submission
router.post('/challenges', (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      success: false,
      error: 'Both title and description are required.',
    });
  }

  if (title.length > 80) {
    return res.status(400).json({
      success: false,
      error: 'Title must be 80 characters or fewer.',
    });
  }

  const challenge = {
    id:          nextId++,
    title:       title.trim(),
    description: description.trim(),
    submittedAt: new Date().toISOString(),
  };

  submissions.push(challenge);
  res.status(201).json({ success: true, data: challenge });
});

// DELETE /api/challenges/:id — remove a submission
router.delete('/challenges/:id', (req, res) => {
  const id    = parseInt(req.params.id, 10);
  const index = submissions.findIndex(s => s.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Challenge not found.' });
  }

  submissions.splice(index, 1);
  res.json({ success: true, message: `Challenge ${id} deleted.` });
});

module.exports = router;