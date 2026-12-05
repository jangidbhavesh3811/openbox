const express = require('express');
const cors = require('cors');
const routes = require('./app/routes');
const { notFound, errorHandler } = require('./app/middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
