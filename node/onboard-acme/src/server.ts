import express from 'express';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.get('/', (_req, res) => {
    res.send('<h1>Acme orders</h1><p>Nothing here yet.</p>');
});

app.listen(port, '0.0.0.0', () => {
    console.log(`App on http://localhost:${port}`);
});
