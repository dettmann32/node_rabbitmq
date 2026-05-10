const express = require('express');
const cors = require('cors');
require('dotenv').config();

const messagesRouter = require('./routes/messages');
const { startConsumer } = require('./rabbitmq/consumer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/messages', messagesRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

startConsumer().catch(console.error);

app.listen(PORT, () => {
  console.log(`[Server] Rodando em http://localhost:${PORT}`);
});
