import express from 'express';
import candidateRoutes from './modules/candidates/candidateRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export const app = express();

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({
    message: 'LTI ATS backend is running',
  });
});

app.use('/api/candidates', candidateRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
