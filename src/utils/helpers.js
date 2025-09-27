// Utilidades generales para la API CADEP

/**
 * Formatear respuesta exitosa estándar
 */
const successResponse = (data, message = 'Operación exitosa', extra = {}) => {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
    ...extra
  };
};

/**
 * Formatear respuesta de error estándar
 */
const errorResponse = (message = 'Ocurrió un error', error = 'Error', extra = {}) => {
  return {
    success: false,
    error,
    message,
    timestamp: new Date().toISOString(),
    ...extra
  };
};

/**
 * Formatear respuesta con paginación
 */
const paginatedResponse = (data, pagination, message = 'Datos obtenidos exitosamente') => {
  return successResponse(data, message, {
    pagination: {
      limit: pagination.limit,
      offset: pagination.offset,
      returned: Array.isArray(data) ? data.length : 0,
      hasMore: Array.isArray(data) ? data.length === pagination.limit : false,
      ...pagination
    }
  });
};

/**
 * Calcular días de espera desde una fecha
 */
const calculateWaitingDays = (createDate) => {
  if (!createDate) return 0;
  
  const created = new Date(createDate);
  const now = new Date();
  const diffTime = Math.abs(now - created);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Construir nombre completo a partir de componentes
 */
const buildFullName = (nameComponents) => {
  const {
    firstname, middlename, thirdname,
    lastname, secondlastname, thirdlastname
  } = nameComponents;
  
  const names = [
    firstname, middlename, thirdname,
    lastname, secondlastname, thirdlastname
  ].filter(name => name && name.trim().length > 0);
  
  return names.join(' ');
};

/**
 * Validar email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validar URL
 */
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validar teléfono guatemalteco
 */
const isValidGuatemalaTelephone = (phone) => {
  if (!phone) return true; // Opcional
  
  // Formatos válidos: 2234-5678, +502 2234-5678, 5555-1111, etc.
  const phoneRegex = /^(\+502\s?)?[2-7]\d{3}[-\s]?\d{4}$/;
  return phoneRegex.test(phone.replace(/\s+/g, ' ').trim());
};

/**
 * Sanitizar string para prevenir XSS básico
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  
  return str
    .trim()
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '');
};

/**
 * Generar ID único simple
 */
const generateId = (prefix = '') => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `${prefix}${timestamp}${random}`.toUpperCase();
};

/**
 * Formatear moneda
 */
const formatCurrency = (amount, currency = 'USD') => {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  });
  return formatter.format(amount);
};

/**
 * Calcular edad a partir de fecha de nacimiento
 */
const calculateAge = (birthDate) => {
  if (!birthDate) return null;
  
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * Formatear fecha para mostrar
 */
const formatDate = (date, locale = 'es-GT') => {
  if (!date) return null;
  
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Formatear fecha y hora para mostrar
 */
const formatDateTime = (date, locale = 'es-GT') => {
  if (!date) return null;
  
  return new Date(date).toLocaleString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Validar rango de edades
 */
const validateAgeRange = (minAge, maxAge) => {
  const errors = [];
  
  if (minAge !== null && minAge !== undefined) {
    if (isNaN(minAge) || minAge < 0 || minAge > 18) {
      errors.push('La edad mínima debe estar entre 0 y 18 años');
    }
  }
  
  if (maxAge !== null && maxAge !== undefined) {
    if (isNaN(maxAge) || maxAge < 0 || maxAge > 18) {
      errors.push('La edad máxima debe estar entre 0 y 18 años');
    }
  }
  
  if (minAge && maxAge && minAge > maxAge) {
    errors.push('La edad mínima no puede ser mayor a la edad máxima');
  }
  
  return errors;
};

/**
 * Escapar SQL básico (usar con cuidado, mejor usar parámetros prepared)
 */
const escapeSql = (str) => {
  if (typeof str !== 'string') return str;
  return str.replace(/'/g, "''").replace(/;/g, '');
};

/**
 * Generar token simple (no usar para seguridad crítica)
 */
const generateSimpleToken = (length = 32) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Delay/sleep para pruebas o rate limiting
 */
const delay = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Truncar texto con elipsis
 */
const truncateText = (text, maxLength = 100, suffix = '...') => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Capitalizar primera letra de cada palabra
 */
const capitalizeWords = (str) => {
  if (!str) return str;
  return str.replace(/\b\w/g, char => char.toUpperCase());
};

/**
 * Remover acentos de texto
 */
const removeAccents = (str) => {
  if (!str) return str;
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse,
  calculateWaitingDays,
  buildFullName,
  isValidEmail,
  isValidUrl,
  isValidGuatemalaTelephone,
  sanitizeString,
  generateId,
  formatCurrency,
  calculateAge,
  formatDate,
  formatDateTime,
  validateAgeRange,
  escapeSql,
  generateSimpleToken,
  delay,
  truncateText,
  capitalizeWords,
  removeAccents
};