import amqp from 'amqplib';

// The tests set their own queue, so the app running in the dev terminal doesn't take their jobs.
export const QUEUE = process.env.JOBS_QUEUE ?? 'jobs';

// RABBITMQ_URL points at the RabbitMQ running in this sandbox.
export const connection = await amqp.connect(process.env.RABBITMQ_URL);

export const channel = await connection.createChannel();

// Durable, so queued jobs survive a broker restart.
await channel.assertQueue(QUEUE, { durable: true });

export function publish(job) {
    channel.sendToQueue(QUEUE, Buffer.from(JSON.stringify(job)), { persistent: true });
}
