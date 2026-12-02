import 'dotenv/config';
import express from 'express';
import catRouter from './api/routes/cat-router.js';
import userRouter from './api/routes/user-router.js';
import authRouter from './api/routes/auth-router.js';
import { notFoundHandler, errorHandler } from './middlewares/error-handlers.js';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 3000;


app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cors());

app.use('/api/v1/cats', catRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/auth', authRouter);

app.use(notFoundHandler);
app.use(errorHandler);

const res = await fetch(
  'https://api.souslab.site/v1/items?q=burrito&city=Austin&state=TX&min_price=0.01&max_price=10&limit=5',
  { headers: { 'dk_live_ax2c3OC7eyp61SxvfquVEA0pEoIh6RIDYYqQpidwCaw': process.env.SOUSLAB_API_KEY } },
);

export default app;