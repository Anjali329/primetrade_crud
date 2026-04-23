const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security Middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
});
app.use('/api', limiter);

// Standard Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes Definition
const authRouter = require('./routes/auth.routes');
const taskRouter = require('./routes/task.routes');

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/tasks', taskRouter);
// Healthcheck
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is running smooth' });
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
