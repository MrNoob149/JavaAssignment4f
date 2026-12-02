import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const { default: app } = await import('./app.js');

const hostname = '127.0.0.1';
const port = 3000;

console.log(`Hello ${process.env.HELLO}`)

app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});

