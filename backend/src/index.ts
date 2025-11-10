import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import votesRouter from './routes/votes';
import amendementsRouter from './routes/amendements';
import { startScheduler } from './scheduler';
import logger from './services/logger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'API Assemblée Nationale - Votes Parlementaires',
    version: '1.0.0',
    endpoints: {
      votes: '/api/votes',
      dates: '/api/votes/dates',
      votesByDate: '/api/votes/by-date/:date',
      voteDetail: '/api/votes/:id',
      amendements: '/api/amendements',
      amendementsByTexte: '/api/amendements/texte/:texteRef',
      amendementsByVote: '/api/amendements/vote/:voteId'
    }
  });
});

app.use('/api/votes', votesRouter);
app.use('/api/amendements', amendementsRouter);

// Error handling
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Erreur interne du serveur'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Server is running on port ${PORT}`);
  logger.info(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Start the scheduler for automatic data fetching
  if (process.env.NODE_ENV !== 'test') {
    startScheduler();
  }
});

export default app;
