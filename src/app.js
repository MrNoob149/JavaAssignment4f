import 'dotenv/config';
import express from 'express';
import { notFoundHandler, errorHandler } from './middlewares/error-handlers.js';
import cors from 'cors';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cors());

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
app.get('/', (_req, res) => res.sendFile(resolve(projectRoot, 'example.html')));
app.get('/main.js', (_req, res) => res.sendFile(resolve(projectRoot, 'main.js')));
app.get('/favicon.ico', (_req, res) => res.sendStatus(204));

const fetchSousLab = async (path) => {
  const apiKey = process.env.SOUSLAB_API_KEY;
  if (!apiKey) {
    const error = new Error('SOUSLAB_API_KEY is not configured');
    error.status = 500;
    throw error;
  }

  return fetch(new URL(path, 'https://api.souslab.site'), {
    headers: { 'X-API-Key': apiKey },
  });
};

app.get('/api/v1/restaurants', async (req, res, next) => {
  try {
    const params = new URLSearchParams({ limit: '20' });
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (query) {
      params.set('q', query);
    }

    const response = await fetchSousLab(`/v1/restaurants?${params}`);
    return res.status(response.status).json(await response.json());
  } catch (error) {
    return next(error);
  }
});

app.get('/api/v1/restaurants/:id/menu', async (req, res, next) => {
  try {
    const restaurantId = encodeURIComponent(req.params.id);
    const response = await fetchSousLab(`/v1/restaurants/${restaurantId}/menu`);
    return res.status(response.status).json(await response.json());
  } catch (error) {
    return next(error);
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;