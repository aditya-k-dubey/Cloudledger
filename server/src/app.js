const costRoutes = require('./routes/costRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const summaryRoutes = require('./routes/summaryRoutes');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const env = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: env.clientOrigin })); // only our React app may call the API
app.use(express.json({ limit: '100kb' }));   // parse JSON bodies
if (env.nodeEnv !== 'test') app.use(morgan('dev')); // log each request

app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'degraded', database: dbUp });
});


app.use('/api/costs', costRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/summary', summaryRoutes);

app.use(notFound);     // must come after all routes
app.use(errorHandler); // must be last

module.exports = app;