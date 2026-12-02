import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const app = express();
const port = process.env.PORT || 3000;
const directory = path.dirname(fileURLToPath(import.meta.url));
const itemsUrl =
  'https://api.souslab.site/v1/items?q=burrito&city=Austin&state=TX&min_price=0.01&max_price=10&limit=5';

app.get('/', (_request, response) => {
  response.sendFile(path.join(directory, 'example.html'));
});

app.get('/main.js', (_request, response) => {
  response.sendFile(path.join(directory, 'main.js'));
});

app.get('/api/restaurants', async (_request, response) => {
  const apiKey = process.env.SOUSLAB_API_KEY;
  const apiKeyHeader = process.env.SOUSLAB_API_KEY_HEADER;
  if (!apiKey || !apiKeyHeader) {
    return response.status(500).json({
      error: 'SOUSLAB_API_KEY and SOUSLAB_API_KEY_HEADER must be configured',
    });
  }

  try {
    const upstreamResponse = await fetch(itemsUrl, {
      headers: { [apiKeyHeader]: apiKey },
    });
    const result = await upstreamResponse.json();

    response.status(upstreamResponse.status).json(result);
  } catch (error) {
    console.error('Restaurant information request failed:', error);
    response.status(502).json({ error: 'Unable to retrieve restaurant information' });
  }
});

app.listen(port, () => {
  console.log(`App running at http://localhost:${port}`);
});
