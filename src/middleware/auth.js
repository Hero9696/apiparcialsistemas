const jwt = require('jsonwebtoken');
const RegisteredDonor = require('../models/RegisteredDonor');

// Clave secreta para JWT (en producción usar variable de entorno)
const JWT_SECRET = process.env.JWT_SECRET || 'cadep-secret-key-2024';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generar token JWT
const generateToken = (donorId, email, username) => {
  return jwt.sign(
    { 
      donorId,
      email,
      username,
      type: 'registered_donor'
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// Middleware para verificar token JWT
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Token de acceso requerido',
        message: 'Por favor inicia sesión para acceder a este recurso'
      });
    }

    // Verificar token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Obtener datos actuales del donador
    const donor = await RegisteredDonor.getById(decoded.donorId);
    
    if (!donor) {
      return res.status(401).json({
        success: false,
        error: 'Token inválido',
        message: 'El usuario asociado al token no existe'
      });
    }

    // Agregar datos del donador al request
    req.donor = {
      id: donor.id_registereddonor,
      id_int: donor.id_registereddonor_int,
      email: donor.email_registereddonor,
      username: donor.username_registereddonor,
      firstName: donor.firstname_registereddonor,
      lastName: donor.lastname_registereddonor,
      fullName: `${donor.firstname_registereddonor} ${donor.lastname_registereddonor}`.trim()
    };

    next();

  } catch (error) {
    console.error('Error verificando token:', error);

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expirado',
        message: 'Tu sesión ha expirado. Por favor inicia sesión nuevamente'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Token inválido',
        message: 'El token proporcionado no es válido'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Error de autenticación',
      message: 'Error interno del servidor'
    });
  }
};

// Middleware opcional - no requiere token pero lo procesa si existe
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const donor = await RegisteredDonor.getById(decoded.donorId);
        
        if (donor) {
          req.donor = {
            id: donor.id_registereddonor,
            id_int: donor.id_registereddonor_int,
            email: donor.email_registereddonor,
            username: donor.username_registereddonor,
            firstName: donor.firstname_registereddonor,
            lastName: donor.lastname_registereddonor,
            fullName: `${donor.firstname_registereddonor} ${donor.lastname_registereddonor}`.trim()
          };
        }
      } catch (error) {
        // Token inválido o expirado, pero continúa sin autenticación
        console.log('Token opcional inválido o expirado:', error.message);
      }
    }

    next();

  } catch (error) {
    console.error('Error en autenticación opcional:', error);
    next(); // Continúa sin autenticación
  }
};

module.exports = {
  generateToken,
  authenticateToken,
  optionalAuth,
  JWT_SECRET,
  JWT_EXPIRES_IN
};