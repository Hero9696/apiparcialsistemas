const { upload } = require('../../config/localStorage');

// Middleware para manejar una sola imagen
const handleSingleImage = (fieldName = 'image') => {
  return (req, res, next) => {
    const uploadSingle = upload.single(fieldName);
    
    uploadSingle(req, res, (err) => {
      if (err) {
        console.error('Error en upload de imagen:', err);
        
        // Manejar diferentes tipos de errores
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            error: 'Archivo muy grande',
            message: 'El archivo no puede superar los 5MB'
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
          message: 'Error al subir el archivo'
        });
      }
      
      // Verificar si se subió un archivo
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'Sin archivo',
          message: 'No se proporcionó ningún archivo'
        });
      }
      
      console.log('📤 Archivo recibido:', {
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      });
      
      next();
    });
  };
};

// Middleware para manejar múltiples imágenes
const handleMultipleImages = (fieldName = 'images', maxCount = 5) => {
  return (req, res, next) => {
    const uploadMultiple = upload.array(fieldName, maxCount);
    
    uploadMultiple(req, res, (err) => {
      if (err) {
        console.error('Error en upload múltiple:', err);
        
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            error: 'Archivo muy grande',
            message: 'Uno o más archivos superan los 5MB'
          });
        }
        
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            error: 'Demasiados archivos',
            message: `Máximo ${maxCount} archivos permitidos`
          });
        }
        
        return res.status(400).json({
          success: false,
          error: 'Error de carga',
          message: 'Error al subir los archivos'
        });
      }
      
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Sin archivos',
          message: 'No se proporcionaron archivos'
        });
      }
      
      console.log(`📤 ${req.files.length} archivos recibidos`);
      
      next();
    });
  };
};

// Middleware para validación adicional de imágenes
const validateImageContent = async (req, res, next) => {
  try {
    const sharp = require('sharp');
    
    // Si es un solo archivo
    if (req.file) {
      try {
        const metadata = await sharp(req.file.buffer).metadata();
        
        // Validar dimensiones mínimas
        if (metadata.width < 100 || metadata.height < 100) {
          return res.status(400).json({
            success: false,
            error: 'Imagen muy pequeña',
            message: 'La imagen debe ser de al menos 100x100 píxeles'
          });
        }
        
        // Validar dimensiones máximas
        if (metadata.width > 4000 || metadata.height > 4000) {
          return res.status(400).json({
            success: false,
            error: 'Imagen muy grande',
            message: 'La imagen no puede superar los 4000x4000 píxeles'
          });
        }
        
        // Agregar metadata al request
        req.imageMetadata = metadata;
        
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Imagen corrupta',
          message: 'El archivo no es una imagen válida'
        });
      }
    }
    
    // Si son múltiples archivos
    if (req.files) {
      const metadataArray = [];
      
      for (let i = 0; i < req.files.length; i++) {
        try {
          const metadata = await sharp(req.files[i].buffer).metadata();
          
          if (metadata.width < 100 || metadata.height < 100) {
            return res.status(400).json({
              success: false,
              error: 'Imagen muy pequeña',
              message: `La imagen ${i + 1} debe ser de al menos 100x100 píxeles`
            });
          }
          
          if (metadata.width > 4000 || metadata.height > 4000) {
            return res.status(400).json({
              success: false,
              error: 'Imagen muy grande',
              message: `La imagen ${i + 1} no puede superar los 4000x4000 píxeles`
            });
          }
          
          metadataArray.push(metadata);
          
        } catch (error) {
          return res.status(400).json({
            success: false,
            error: 'Imagen corrupta',
            message: `El archivo ${i + 1} no es una imagen válida`
          });
        }
      }
      
      req.imagesMetadata = metadataArray;
    }
    
    next();
    
  } catch (error) {
    console.error('Error validando contenido de imagen:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno',
      message: 'Error al validar la imagen'
    });
  }
};

// Middleware para logging de uploads
const logImageUpload = (req, res, next) => {
  const originalSend = res.json;
  
  res.json = function(data) {
    // Log del resultado
    if (data.success) {
      const fileInfo = req.file ? 
        `${req.file.originalname} (${(req.file.size / 1024).toFixed(1)}KB)` :
        `${req.files?.length || 0} archivos`;
        
      console.log(`📸 Upload exitoso: ${fileInfo} - Usuario: ${req.ip}`);
    } else {
      console.log(`❌ Upload fallido: ${data.message} - Usuario: ${req.ip}`);
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

// Middleware para limpiar buffer después del procesamiento
const cleanupBuffer = (req, res, next) => {
  const originalSend = res.json;
  
  res.json = function(data) {
    // Limpiar buffers para liberar memoria
    if (req.file && req.file.buffer) {
      req.file.buffer = null;
    }
    
    if (req.files) {
      req.files.forEach(file => {
        if (file.buffer) {
          file.buffer = null;
        }
      });
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

module.exports = {
  handleSingleImage,
  handleMultipleImages,
  validateImageContent,
  logImageUpload,
  cleanupBuffer
};