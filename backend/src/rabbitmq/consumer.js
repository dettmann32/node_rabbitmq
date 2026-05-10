const { Connection } = require('rabbitmq-client');
require('dotenv').config();

const RABBITMQ_URL =
  `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASS}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;

async function startConsumer() {

  const rabbit = new Connection(RABBITMQ_URL);

  rabbit.on('error', (err) => {
    console.log('RabbitMQ connection error', err);
  });

  rabbit.on('connection', () => {
    console.log('Connection successfully established');
  });

  const sub = rabbit.createConsumer(
    {
      queue: 'user-events',
      queueOptions: { durable: true },
      qos: { prefetchCount: 2 },
    },
    async (msg) => {
      try {
        const data = JSON.parse(msg.body);

        console.log('received message:', data);

      } catch (err) {
        console.log('Error processing message', err);
      }
    }
  );

  sub.on('error', (err) => {
    console.log('consumer error (user-events)', err);
  });

  async function onShutdown() {
    await sub.close();
    await rabbit.close();
  }

  process.on('SIGINT', onShutdown);
  process.on('SIGTERM', onShutdown);
}

module.exports = {startConsumer};