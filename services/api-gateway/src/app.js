const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

// Common middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// Rate limiting: max 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// Gateway health check
app.get('/health', (req, res) => {
  res.status(200).json({ service: 'api-gateway', status: 'UP' });
});

// Proxy routes to microservices
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '' },
  })
);

app.use(
  '/api/employees',
  createProxyMiddleware({
    target: process.env.EMPLOYEE_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/employees': '' },
  })
);

app.use(
  '/api/evaluations',
  createProxyMiddleware({
    target: process.env.EVALUATION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/evaluations': '' },
  })
);

app.use(
  '/api/notifications',
  createProxyMiddleware({
    target: process.env.NOTIFICATION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/api/notifications': '' },
  })
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found on API Gateway' });
});

module.exports = app;