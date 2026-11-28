# Express + RabbitMQ

A small jobs API on Express with a RabbitMQ queue. The API puts jobs on the `jobs` queue, and a worker in
the same process takes them off, handles them and acks each one. RabbitMQ runs inside the sandbox.

## Run it

The API and the worker are already running in the `app` terminal tab, and they restart by themselves
when you save. RabbitMQ runs in the `Database` tab.

Try it from a terminal:

```bash
curl -X POST localhost:3000/api/jobs -H 'Content-Type: application/json' -d '{"type":"welcome-email","to":"ada@example.com"}'
curl localhost:3000/api/jobs/<id from the first reply>
```

## The queue

- The app connects with `RABBITMQ_URL`, which is already set.
- Run `rabbitmqctl list_queues name messages consumers` in a terminal to see the queue.
- A job whose type has no handler is rejected without requeue, so it can't loop forever.
- Every grade starts with an empty broker.

## Test it

```bash
npm test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading. The tests use a
queue of their own, so the running app doesn't take their jobs.

## Files

- `src/worker.js` handles the jobs.
- `src/app.js` holds the routes.
- `src/queue.js` connects to RabbitMQ and declares the queue.
- `test/jobs.test.js` holds the tests.
