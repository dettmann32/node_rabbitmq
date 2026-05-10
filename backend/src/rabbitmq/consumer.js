const amqp = require('amqplib');
const pool = require('../config/database');
require('dotenv').config();

const RABBITMQ_URL = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASS}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;

async function startConsumer() {
  const connection = await amqp.connect(RABBITMQ_URL);
  const channel = await connection.createChannel();
  const queue = 'messages';

  await channel.assertQueue(queue, { durable: true });
  console.log(`[Consumer] Aguardando mensagens na fila "${queue}"...`);

  channel.consume(queue, async (msg) => {
    if (msg !== null) {
      const data = JSON.parse(msg.content.toString());
      console.log('[Consumer] Mensagem recebida:', data);

      try {
        await pool.execute(
          'UPDATE messages SET status = ? WHERE id = ?',
          ['processed', data.id]
        );
        console.log(`[Consumer] Mensagem ${data.id} processada com sucesso.`);
        channel.ack(msg);
      } catch (err) {
        console.error('[Consumer] Erro ao processar mensagem:', err.message);
        channel.nack(msg);
      }
    }
  });
}

module.exports = { startConsumer };
