const { Router } = require('express');
const pool = require('../config/database');
const { publishMessage } = require('../rabbitmq/producer');

const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM messages WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Mensagem não encontrada' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { sender, recipient, content } = req.body;
  if (!sender || !recipient || !content) {
    return res.status(400).json({ error: 'sender, recipient e content são obrigatórios' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO messages (sender, recipient, content) VALUES (?, ?, ?)',
      [sender, recipient, content]
    );

    const message = { id: result.insertId, sender, recipient, content, status: 'pending' };
    await publishMessage(message);

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
