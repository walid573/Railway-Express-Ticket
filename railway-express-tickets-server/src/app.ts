import cors from 'cors';
import express from 'express';
import { toNodeHandler } from 'better-auth/node';

import { auth } from './config/auth';
import router from './routes';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
    credentials: false,
  })
);

// Better Auth must see the raw request stream, so mount it before express.json().
app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.urlencoded({ extended: true }));


app.use(express.json());
app.use('/api/v1', router);

app.get('/', (_req, res) => {
  res.send('Hello World!');
});

export default app;
