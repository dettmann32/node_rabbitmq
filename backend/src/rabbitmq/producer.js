const { Connection } = require('rabbitmq-client');
require('dotenv').config();

const RABBITMQ_URL = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASS}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;

async function publishMessage(message) {

  const rabbit = new Connection(RABBITMQ_URL)

  const pub = rabbit.createPublisher({
    confirm: true,
    maxAttempts: 2,
  })


  // Or publish directly to a queue
  await pub.send('user-events', Buffer.from(JSON.stringify(message))).then(() => {
    console.log('Message published successfully')
  }).catch((err) => {
    console.log('Failed to publish message', err)
  })

  // Clean up when you receive a shutdown signal
  async function onShutdown() {
    await pub.close()

    await rabbit.close()
  }
  process.on('SIGINT', onShutdown)
  process.on('SIGTERM', onShutdown)
}

module.exports = { publishMessage };
