// Middleware de validación para diferentes tipos de datos

// === FUNCIONES AUXILIARES ===

// Validar email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validar teléfono guatemalteco
const isValidGuatemalaPhone = (phone) => {
  if (!phone) return true; // Opcional
  
  // Formatos válidos: 2234-5678, +502 2234-5678, 5555-1111, etc.
  const phoneRegex = /^(\+502\s?)?[2-7]\d{3}[-\s]?\d{4}$/;
  return phoneRegex.test(phone.replace(/\s+/g, ' ').trim());
};

// === VALIDACIONES GENERALES ===

// Validar ID numérico
const validateNumericId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = parseInt(req.params[paramName]);
    
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: `El ${paramName} debe ser un número positivo`,
        timestamp: new Date().toISOString()
      });
    }
    
    req.params[paramName] = id;
    next();
  };
};

// Validar parámetros de paginación
const validatePagination = (req, res, next) => {
  const limit = parseInt(req.query.limit) || 20;
  const offset = parseInt(req.query.offset) || 0;
  
  if (limit < 1 || limit > 100) {
    return res.status(400).json({
      success: false,
      error: 'Parámetro inválido',
      message: 'El límite debe estar entre 1 y 100',
      timestamp: new Date().toISOString()
    });
  }
  
  if (offset < 0) {
    return res.status(400).json({
      success: false,
      error: 'Parámetro inválido',
      message: 'El offset no puede ser negativo',
      timestamp: new Date().toISOString()
    });
  }
  
  req.pagination = { limit, offset };
  next();
};

// Validar filtros de búsqueda de pacientes
const validatePatientFilters = (req, res, next) => {
  const errors = [];
  
  // Validar género
  if (req.query.gender && !['Male', 'Female'].includes(req.query.gender)) {
    errors.push('El género debe ser Male o Female');
  }
  
  // Validar edades
  if (req.query.minAge) {
    const minAge = parseInt(req.query.minAge);
    if (isNaN(minAge) || minAge < 0 || minAge > 18) {
      errors.push('La edad mínima debe estar entre 0 y 18 años');
    } else {
      req.query.minAge = minAge;
    }
  }
  
  if (req.query.maxAge) {
    const maxAge = parseInt(req.query.maxAge);
    if (isNaN(maxAge) || maxAge < 0 || maxAge > 18) {
      errors.push('La edad máxima debe estar entre 0 y 18 años');
    } else {
      req.query.maxAge = maxAge;
    }
  }
  
  // Validar que minAge <= maxAge
  if (req.query.minAge && req.query.maxAge && req.query.minAge > req.query.maxAge) {
    errors.push('La edad mínima no puede ser mayor a la edad máxima');
  }
  
  // Validar IDs numéricos
  if (req.query.branchId) {
    const branchId = parseInt(req.query.branchId);
    if (isNaN(branchId) || branchId <= 0) {
      errors.push('El ID de sucursal debe ser un número positivo');
    } else {
      req.query.branchId = branchId;
    }
  }
  
  if (req.query.departmentId) {
    const departmentId = parseInt(req.query.departmentId);
    if (isNaN(departmentId) || departmentId <= 0) {
      errors.push('El ID de departamento debe ser un número positivo');
    } else {
      req.query.departmentId = departmentId;
    }
  }
  
  if (req.query.municipalityId) {
    const municipalityId = parseInt(req.query.municipalityId);
    if (isNaN(municipalityId) || municipalityId <= 0) {
      errors.push('El ID de municipio debe ser un número positivo');
    } else {
      req.query.municipalityId = municipalityId;
    }
  }
  
  // Validar ordenamiento
  const validOrderBy = ['age', 'name', 'date', 'waiting_days'];
  if (req.query.orderBy && !validOrderBy.includes(req.query.orderBy)) {
    errors.push(`El orderBy debe ser uno de: ${validOrderBy.join(', ')}`);
  }
  
  const validOrder = ['asc', 'desc'];
  if (req.query.order && !validOrder.includes(req.query.order)) {
    errors.push('El order debe ser asc o desc');
  }
  
  // Validar longitud de texto
  if (req.query.name && req.query.name.length > 100) {
    errors.push('El nombre no puede tener más de 100 caracteres');
  }
  
  if (req.query.schooling && req.query.schooling.length > 50) {
    errors.push('La escolaridad no puede tener más de 50 caracteres');
  }
  
  if (req.query.religion && req.query.religion.length > 50) {
    errors.push('La religión no puede tener más de 50 caracteres');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Parámetros inválidos',
      message: 'Se encontraron errores en los filtros',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

// Validar URL de imagen
const validateImageUrl = (req, res, next) => {
  const { photoUrl } = req.body;
  
  if (!photoUrl || typeof photoUrl !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Datos requeridos',
      message: 'La URL de la foto es requerida',
      timestamp: new Date().toISOString()
    });
  }
  
  // Validar formato básico de URL
  const urlPattern = /^(https?:\/\/)[\w\-_]+(\.[\w\-_]+)+([\w\-\.,@?^=%&:/~\+#]*[\w\-\@?^=%&/~\+#])?$/;
  if (!urlPattern.test(photoUrl)) {
    return res.status(400).json({
      success: false,
      error: 'URL inválida',
      message: 'La URL de la foto no tiene un formato válido',
      timestamp: new Date().toISOString()
    });
  }
  
  // Validar extensiones de imagen comunes
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
  const hasValidExtension = imageExtensions.some(ext => 
    photoUrl.toLowerCase().includes(ext)
  );
  
  if (!hasValidExtension) {
    return res.status(400).json({
      success: false,
      error: 'Formato de imagen inválido',
      message: 'La URL debe apuntar a una imagen válida (jpg, jpeg, png, gif, webp, svg)',
      timestamp: new Date().toISOString()
    });
  }
  
  if (photoUrl.length > 500) {
    return res.status(400).json({
      success: false,
      error: 'URL muy larga',
      message: 'La URL no puede tener más de 500 caracteres',
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

// Validar campos requeridos
const validateRequiredFields = (requiredFields) => {
  return (req, res, next) => {
    const missingFields = [];
    const emptyFields = [];
    
    for (const field of requiredFields) {
      if (!(field in req.body)) {
        missingFields.push(field);
      } else if (req.body[field] === null || req.body[field] === undefined || req.body[field] === '') {
        emptyFields.push(field);
      }
    }
    
    const errors = [];
    if (missingFields.length > 0) {
      errors.push(`Campos faltantes: ${missingFields.join(', ')}`);
    }
    if (emptyFields.length > 0) {
      errors.push(`Campos vacíos: ${emptyFields.join(', ')}`);
    }
    
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos',
        message: 'Faltan campos requeridos',
        details: errors,
        timestamp: new Date().toISOString()
      });
    }
    
    next();
  };
};

// Sanitizar strings de entrada
const sanitizeStrings = (req, res, next) => {
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    
    return str
      .trim()
      .replace(/[<>]/g, '') // Remover < y >
      .replace(/javascript:/gi, '') // Remover javascript:
      .replace(/on\w+=/gi, ''); // Remover atributos on*=
  };
  
  // Función recursiva para sanitizar objetos anidados
  const sanitizeObject = (obj) => {
    if (obj === null || obj === undefined) return obj;
    
    if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    
    if (typeof obj === 'object') {
      const sanitized = {};
      for (const key in obj) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
      return sanitized;
    }
    
    return obj;
  };
  
  // Sanitizar query parameters
  req.query = sanitizeObject(req.query);
  
  // Sanitizar body parameters
  req.body = sanitizeObject(req.body);
  
  next();
};

// === VALIDACIONES ESPECÍFICAS PARA DONACIONES ===

// Validar datos de donación completos
const validateDonationData = (req, res, next) => {
  const { donorData, amount, paymentMethod, paymentData, patientId } = req.body;
  const errors = [];

  // Validar datos del donador
  if (!donorData || typeof donorData !== 'object') {
    errors.push('Datos del donador son requeridos');
  } else {
    // Email requerido y válido
    if (!donorData.email || !isValidEmail(donorData.email)) {
      errors.push('Email del donador inválido o faltante');
    }
    
    // Nombre requerido
    if (!donorData.firstName || donorData.firstName.trim().length < 2) {
      errors.push('Nombre del donador requerido (mínimo 2 caracteres)');
    }
    
    // Apellido requerido
    if (!donorData.lastName || donorData.lastName.trim().length < 2) {
      errors.push('Apellido del donador requerido (mínimo 2 caracteres)');
    }
    
    // Validar país (opcional, pero si se proporciona debe ser válido)
    if (donorData.country && donorData.country.trim().length < 2) {
      errors.push('País inválido');
    }
    
    // Validar teléfono guatemalteco si se proporciona
    if (donorData.phone && !isValidGuatemalaPhone(donorData.phone)) {
      errors.push('Número de teléfono guatemalteco inválido');
    }
    
    if (donorData.mobile && !isValidGuatemalaPhone(donorData.mobile)) {
      errors.push('Número de móvil guatemalteco inválido');
    }
  }

  // Validar monto
  if (!amount || typeof amount !== 'number') {
    errors.push('Monto de donación requerido');
  } else {
    if (amount < 5) {
      errors.push('Monto mínimo de donación es $5');
    }
    if (amount > 10000) {
      errors.push('Monto máximo de donación es $10,000');
    }
    if (amount < 0) {
      errors.push('El monto no puede ser negativo');
    }
  }

  // Validar método de pago
  const validPaymentMethods = [
    'Credit Card', 'Debit Card', 'PayPal', 'Bank Transfer', 
    'Wire Transfer', 'Cash', 'Check', 'Mobile Payment'
  ];
  if (!paymentMethod || !validPaymentMethods.includes(paymentMethod)) {
    errors.push(`Método de pago inválido. Válidos: ${validPaymentMethods.join(', ')}`);
  }

  // Validar datos de pago según el método
  if (!paymentData || typeof paymentData !== 'object') {
    errors.push('Datos de pago son requeridos');
  } else {
    if (paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') {
      if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv) {
        errors.push('Datos de tarjeta incompletos (número, fecha, CVV)');
      } else {
        // Validar número de tarjeta básico
        const cardNumber = paymentData.cardNumber.replace(/[\s-]/g, '');
        if (!/^\d{13,19}$/.test(cardNumber)) {
          errors.push('Número de tarjeta inválido');
        }
        
        // Validar fecha de expiración
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentData.expiryDate)) {
          errors.push('Fecha de expiración inválida (MM/YY)');
        }
        
        // Validar CVV
        if (!/^\d{3,4}$/.test(paymentData.cvv)) {
          errors.push('CVV inválido (3-4 dígitos)');
        }
      }
    } else if (paymentMethod === 'PayPal') {
      if (!paymentData.email || !isValidEmail(paymentData.email)) {
        errors.push('Email de PayPal inválido');
      }
    } else if (paymentMethod === 'Bank Transfer' || paymentMethod === 'Wire Transfer') {
      if (!paymentData.bankAccount || !paymentData.accountHolder) {
        errors.push('Datos bancarios incompletos');
      }
    } else if (paymentMethod === 'Mobile Payment') {
      if (!paymentData.phoneNumber || !isValidGuatemalaPhone(paymentData.phoneNumber)) {
        errors.push('Número de teléfono para pago móvil inválido');
      }
    }
  }

  // Validar ID de paciente si se proporciona
  if (patientId !== null && patientId !== undefined) {
    const id = parseInt(patientId);
    if (isNaN(id) || id <= 0) {
      errors.push('ID de paciente inválido');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Datos de donación inválidos',
      message: 'Se encontraron errores en los datos de donación',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }

  next();
};

// Validar filtros de búsqueda de donaciones
const validateDonationFilters = (req, res, next) => {
  const errors = [];

  // Validar tipo de donador
  if (req.query.donorType && !['S', 'R'].includes(req.query.donorType)) {
    errors.push('Tipo de donador debe ser S (simple) o R (registrado)');
  }

  // Validar método de pago
  const validPaymentMethods = [
    'Credit Card', 'Debit Card', 'PayPal', 'Bank Transfer', 
    'Wire Transfer', 'Cash', 'Check', 'Mobile Payment'
  ];
  if (req.query.paymentMethod && !validPaymentMethods.includes(req.query.paymentMethod)) {
    errors.push(`Método de pago inválido. Válidos: ${validPaymentMethods.join(', ')}`);
  }

  // Validar moneda
  const validCurrencies = ['USD', 'GTQ', 'EUR'];
  if (req.query.currency && !validCurrencies.includes(req.query.currency)) {
    errors.push(`Moneda inválida. Válidas: ${validCurrencies.join(', ')}`);
  }

  // Validar rangos de monto
  if (req.query.minAmount) {
    const minAmount = parseFloat(req.query.minAmount);
    if (isNaN(minAmount) || minAmount < 0) {
      errors.push('Monto mínimo inválido');
    }
  }

  if (req.query.maxAmount) {
    const maxAmount = parseFloat(req.query.maxAmount);
    if (isNaN(maxAmount) || maxAmount < 0) {
      errors.push('Monto máximo inválido');
    }
  }

  if (req.query.minAmount && req.query.maxAmount && 
      parseFloat(req.query.minAmount) > parseFloat(req.query.maxAmount)) {
    errors.push('Monto mínimo no puede ser mayor al máximo');
  }

  // Validar fechas
  if (req.query.dateFrom && isNaN(new Date(req.query.dateFrom).getTime())) {
    errors.push('Fecha desde inválida (formato YYYY-MM-DD)');
  }

  if (req.query.dateTo && isNaN(new Date(req.query.dateTo).getTime())) {
    errors.push('Fecha hasta inválida (formato YYYY-MM-DD)');
  }

  // Validar ordenamiento
  const validOrderBy = ['amount', 'date', 'donor', 'patient'];
  if (req.query.orderBy && !validOrderBy.includes(req.query.orderBy)) {
    errors.push(`Ordenamiento inválido. Válidos: ${validOrderBy.join(', ')}`);
  }

  if (req.query.order && !['asc', 'desc'].includes(req.query.order)) {
    errors.push('Orden debe ser asc o desc');
  }

  // Validar flags mutuamente excluyentes
  if (req.query.generalOnly === 'true' && req.query.patientOnly === 'true') {
    errors.push('No se pueden activar generalOnly y patientOnly simultáneamente');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Filtros inválidos',
      message: 'Se encontraron errores en los filtros de donaciones',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }

  next();
};

// Validar límites de donaciones por seguridad
const validateDonationLimits = (req, res, next) => {
  const { amount } = req.body;
  const errors = [];

  // Límite diario por IP (simulado)
  const dailyLimit = 5000; // $5000 por IP por día
  const currentAmount = parseFloat(amount) || 0;

  if (currentAmount > dailyLimit) {
    errors.push(`Límite diario de donaciones excedido ($${dailyLimit})`);
  }

  // Validar montos sospechosos
  if (currentAmount > 1000 && (!req.body.donorData || !req.body.donorData.phone)) {
    errors.push('Para donaciones mayores a $1000 se requiere número de teléfono');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Límites de donación',
      message: 'La donación excede los límites permitidos',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }

  next();
};

// === EXPORTAR TODAS LAS FUNCIONES ===

module.exports = {
  // Validaciones generales
  validateNumericId,
  validatePagination,
  validatePatientFilters,
  validateImageUrl,
  validateRequiredFields,
  sanitizeStrings,
  // Validaciones específicas de donaciones
  validateDonationData,
  validateDonationFilters,
  validateDonationLimits,
  // Funciones auxiliares (por si se necesitan en otros lugares)
  isValidEmail,
  isValidGuatemalaPhone
};