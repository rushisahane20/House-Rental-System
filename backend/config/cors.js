import env from './env.js';

const corsOptions = {
  origin(origin, callback) {
    // Allow requests with no Origin header (e.g., server-to-server, curl, health checks)
    if (!origin) {
      return callback(null, true);
    }

    if (env.clientUrls.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS policy: Origin ${origin} is not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

export default corsOptions;
