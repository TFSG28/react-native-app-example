import express from 'express';
import routes from './routes';
import cors from 'cors';
import apiLimiter from './middleware/rateLimiter';

const app = express();

app.use(cors());
app.use(express.json());
app.use(apiLimiter);
app.use('/api', routes); // all API routes under /api

export default app;
