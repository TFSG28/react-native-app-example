import rateLimit from 'express-rate-limit';

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,                 // Limit each IP to 100 requests per window
  message: 'Too many requests, please try again later.',
  standardHeaders: true,    // Return rate limit info in headers
  legacyHeaders: false,     // Disable `X-RateLimit-*` headers
});

export default apiLimiter;
