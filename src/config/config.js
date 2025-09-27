// src/config/config.js

require('dotenv').config(); // Dejaremos que este sea el único lugar (aparte de app.js) que lo llame

const config = {
  // Configuración del servidor
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // ==================== AÑADIR ESTO ====================
  // Configuración de la Base de Datos
  db: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    name: process.env.DB_NAME
  },
  // ======================================================

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback_secret_key',
    expiresIn: '7d'
  },
  
  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  },
  
  // ... (el resto de tu configuración se queda igual)
  states: {
    ACTIVE: 1,
    INACTIVE: 2,
    // ...
  },
  donorTypes: {
    SIMPLE: 'S',
    REGISTERED: 'R'
  },
  donations: {
    defaultCurrency: 'USD',
    minAmount: 5,
    maxAmount: 10000
  }
};

module.exports = config;