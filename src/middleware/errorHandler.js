// Middleware para manejar rutas no encontradas
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Ruta no encontrada - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Middleware para manejo centralizado de errores
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log del error
  console.error('📛 Error capturado:', {
    message: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString(),
    ip: req.ip
  });

  // Error de validación de MongoDB/Mongoose (si aplica)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      statusCode: 400,
      message: `Error de validación: ${message}`
    };
  }

  // Error de clave duplicada
  if (err.code === 11000 || err.errno === 1062) {
    const message = 'Recurso duplicado - El registro ya existe';
    error = {
      statusCode: 409,
      message
    };
  }

  // Error de MySQL
  if (err.code && err.code.startsWith('ER_')) {
    let message = 'Error de base de datos';
    let statusCode = 500;

    switch (err.code) {
      case 'ER_NO_SUCH_TABLE':
        message = 'Tabla no encontrada en la base de datos';
        statusCode = 500;
        break;
      case 'ER_DUP_ENTRY':
        message = 'El registro ya existe';
        statusCode = 409;
        break;
      case 'ER_BAD_FIELD_ERROR':
        message = 'Campo no válido en la consulta';
        statusCode = 400;
        break;
      case 'ER_PARSE_ERROR':
        message = 'Error de sintaxis en la consulta';
        statusCode = 500;
        break;
      case 'ER_ACCESS_DENIED_ERROR':
        message = 'Acceso denegado a la base de datos';
        statusCode = 500;
        break;
      default:
        message = `Error de base de datos: ${err.sqlMessage || err.message}`;
    }

    error = { statusCode, message };
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    error = {
      statusCode: 401,
      message: 'Token JWT inválido'
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      statusCode: 401,
      message: 'Token JWT expirado'
    };
  }

  // Respuesta de error estandarizada
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.statusCode === 500 ? 'Error interno del servidor' : 'Error en la solicitud',
    message: error.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      details: {
        originalError: err.name,
        code: err.code,
        errno: err.errno
      }
    })
  });
};

module.exports = {
  notFoundHandler,
  errorHandler
};