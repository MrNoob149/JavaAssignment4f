import 'dotenv/config';
import express from 'express';
import catRouter from './api/routes/cat-router.js';
import userRouter from './api/routes/user-router.js';
import authRouter from './api/routes/auth-router.js';
import { notFoundHandler, errorHandler } from './middlewares/error-handlers.js';
import cors from 'cors';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = process.env.PORT || 3000;


app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cors());

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
app.get('/', (_req, res) => res.sendFile(resolve(projectRoot, 'example.html')));
app.get('/main.js', (_req, res) => res.sendFile(resolve(projectRoot, 'main.js')));

app.use('/api/v1/cats', catRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/auth', authRouter);

app.get('/api/v1/souslab/items', async (_req, res, next) => {
  try {
    const apiKey = process.env.SOUSLAB_API_KEY;
    if (!apiKey) {
      const error = new Error('SOUSLAB_API_KEY is not configured');
      error.status = 500;
      throw error;
    }

    const response = await fetch(
      'https://api.souslab.site/v1/items?q=burrito&city=Austin&state=TX&min_price=0.01&max_price=10&limit=5',
      { headers: { 'X-API-Key': apiKey } },
    );
    res.status(response.status).json(await response.json());
  } catch (error) {
    next(error);
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;