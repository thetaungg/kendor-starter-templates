import { jobs } from './jobs.js';
import { channel, QUEUE } from './queue.js';

const HANDLERS = {
    'welcome-email': async job => `welcome email sent to ${job.to}`,
    'resize-image': async job => `image ${job.image} resized to ${job.width}px`,
};

/** Takes jobs off the queue one at a time and acks each once it is handled. */
export async function startWorker() {
    await channel.prefetch(1);

    await channel.consume(QUEUE, async message => {
        if (!message) {
            return;
        }

        const job = JSON.parse(message.content.toString());
        const handler = HANDLERS[job.type];

        if (!handler) {
            jobs.set(job.id, { ...job, status: 'failed', error: `unknown job type ${job.type}` });
            // No requeue: a job no handler knows would come straight back.
            channel.nack(message, false, false);
            return;
        }

        const result = await handler(job);

        jobs.set(job.id, { ...job, status: 'done', result });
        channel.ack(message);
    });
}
