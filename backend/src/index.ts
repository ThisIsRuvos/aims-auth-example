import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config.js';
import { sessionMiddleware } from './middleware/session.js';
import authRoutes from './routes/auth.js';

const app = express();

// CORS configuration for development
app.use(cors({
  origin: config.isProduction ? false : 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());

app.use(sessionMiddleware);

app.use('/api', authRoutes);

const frontendDistPath = path.join(__dirname, '..', 'app-client');
app.use(express.static(frontendDistPath));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(config.port, () => {
  console.log(`Server now running on http://localhost:${config.port}`);
  console.log(`FusionAuth Issuer: ${config.fusionAuth.issuer}`);
  console.log(`Environment: ${config.isProduction ? 'production' : 'development'}`);
});

