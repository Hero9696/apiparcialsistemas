const multer = require('multer');

// Configuración simplificada para fotos
const PHOTO_CONFIG = {
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedMimeTypes: [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp'
  ],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp']
};

// Configuración de almacenamiento en memoria para procesamiento
const storage = multer.memoryStorage();

// Filtro de archivos simplificado
const fileFilter = (req, file, cb) => {
  // Verificar tipo MIME
  if (!PHOTO_CONFIG.allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error(`Tipo de archivo no permitido. Permitidos: JPG, PNG, WEBP`);
    error.code = 'INVALID_FILE_TYPE';
    return cb(error, false);
  }

  // Verificar extensión
  const path = require('path');
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  if (!PHOTO_CONFIG.allowedExtensions.includes(fileExtension)) {
    const error = new Error(`Extensión no permitida. Permitidas: .jpg, .jpeg, .png, .webp`);
    error.code = 'INVALID_EXTENSION';
    return cb(error, false);
  }

  cb(null, true);
};

// Configuración de multer simplificada
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: PHOTO_CONFIG.maxFileSize,
    files: 1 // Solo una foto por vez
  }
});

// Middleware para manejar una sola foto
const handleSinglePhoto = (fieldName = 'photo') => {
  return (req, res, next) => {
    const uploadSingle = upload.single(fieldName);
    
    uploadSingle(req, res, (err) => {
      if (err) {
        console.error('Error en upload de foto:', err);
        
        // Manejar diferentes tipos de errores
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            error: 'Archivo muy grande',
            message: 'La foto no puede superar los 5MB'
          });
        }
        
        if (err.code === 'INVALID_FILE_TYPE') {
          return res.status(400).json({
            success: false,
            error: 'Tipo de archivo no válido',
            message: err.message
          });
        }
        
        if (err.code === 'INVALID_EXTENSION') {
          return res.status(400).json({
            success: false,
            error: 'Extensión no válida',
            message: err.message
          });
        }
        
        return res.status(400).json({
          success: false,
          error: 'Error de carga',
          message: 'Error al subir la foto'
        });
      }
      
      // Verificar si se subió un archivo
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'Sin archivo',
          message: 'No se proporcionó ninguna foto'
        });
      }
      
      console.log('📤 Foto recibida:', {
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
        size: `${(req.file.size / 1024).toFixed(1)}KB`
      });
      
      next();
    });
  };
};

// Middleware para validar contenido básico de la imagen
const validatePhotoContent = async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        error: 'Archivo inválido',
        message: 'No se pudo leer el contenido de la foto'
      });
    }

    // Validación básica del buffer
    if (req.file.buffer.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Archivo vacío',
        message: 'La foto está vacía'
      });
    }

    // Validar que sea una imagen real verificando los primeros bytes
    const buffer = req.file.buffer;
    const isJPEG = buffer[0] === 0xFF && buffer[1] === 0xD8;
    const isPNG = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
    const isWEBP = buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50;

    if (!isJPEG && !isPNG && !isWEBP) {
      return res.status(400).json({
        success: false,
        error: 'Archivo corrupto',
        message: 'El archivo no es una imagen válida'
      });
    }

    console.log('✅ Foto validada correctamente');
    next();

  } catch (error) {
    console.error('Error validando foto:', error);
    return res.status(500).json({
      success: false,
      error: 'Error de validación',
      message: 'Error al validar la foto'
    });
  }
};

// Middleware para logging de subida de fotos
const logPhotoUpload = (req, res, next) => {
  const startTime = Date.now();
  
  // Interceptar la respuesta para logging
  const originalSend = res.send;
  res.send = function(data) {
    const duration = Date.now() - startTime;
    
    console.log('📊 Upload de foto completado:', {
      patientId: req.params.id,
      fileName: req.file?.originalname,
      fileSize: req.file ? `${(req.file.size / 1024).toFixed(1)}KB` : 'N/A',
      duration: `${duration}ms`,
      success: res.statusCode < 400
    });
    
    originalSend.call(this, data);
  };
  
  next();
};

module.exports = {
  handleSinglePhoto,
  validatePhotoContent,
  logPhotoUpload,
  PHOTO_CONFIG
};