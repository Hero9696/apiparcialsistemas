const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');

// Configuración de rutas de almacenamiento
const STORAGE_CONFIG = {
  baseDir: path.join(__dirname, '../public/uploads'),
  patients: {
    profiles: 'patients/profiles',
    thumbnails: 'patients/thumbnails',
    gallery: 'patients/gallery'
  },
  temp: 'temp',
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedMimeTypes: [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp'
  ]
};

// Crear directorios si no existen
const ensureDirectories = async () => {
  try {
    const dirs = [
      STORAGE_CONFIG.baseDir,
      path.join(STORAGE_CONFIG.baseDir, STORAGE_CONFIG.temp),
      path.join(STORAGE_CONFIG.baseDir, STORAGE_CONFIG.patients.profiles),
      path.join(STORAGE_CONFIG.baseDir, STORAGE_CONFIG.patients.thumbnails),
      path.join(STORAGE_CONFIG.baseDir, STORAGE_CONFIG.patients.gallery)
    ];

    for (const dir of dirs) {
      try {
        await fs.access(dir);
      } catch {
        await fs.mkdir(dir, { recursive: true });
        console.log(`📁 Directorio creado: ${dir}`);
      }
    }
  } catch (error) {
    console.error('Error creando directorios:', error);
    throw error;
  }
};

// Configuración de almacenamiento temporal para multer
const storage = multer.memoryStorage(); // Usamos memoria para procesar después

// Filtro de archivos
const fileFilter = (req, file, cb) => {
  // Verificar tipo MIME
  if (!STORAGE_CONFIG.allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error(`Tipo de archivo no permitido. Permitidos: ${STORAGE_CONFIG.allowedMimeTypes.join(', ')}`);
    error.code = 'INVALID_FILE_TYPE';
    return cb(error, false);
  }

  // Verificar extensión
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  if (!allowedExtensions.includes(fileExtension)) {
    const error = new Error(`Extensión no permitida. Permitidas: ${allowedExtensions.join(', ')}`);
    error.code = 'INVALID_EXTENSION';
    return cb(error, false);
  }

  cb(null, true);
};

// Configuración de multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: STORAGE_CONFIG.maxFileSize,
    files: 5 // Máximo 5 archivos por request
  }
});

// Generar nombre único para archivo
const generateUniqueFileName = (originalName, patientId, type = 'profile') => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString('hex');
  const extension = path.extname(originalName).toLowerCase();
  
  return `patient_${patientId}_${type}_${timestamp}_${random}${extension}`;
};

// Procesar y guardar imagen con diferentes tamaños
const processAndSaveImage = async (buffer, originalName, patientId, type = 'profile') => {
  try {
    await ensureDirectories();

    const fileName = generateUniqueFileName(originalName, patientId, type);
    const results = {};

    // Configuraciones para diferentes tamaños
    const sizes = {
      original: { width: null, height: null, quality: 90 },
      large: { width: 800, height: 600, quality: 85 },
      medium: { width: 400, height: 400, quality: 80 },
      small: { width: 200, height: 200, quality: 75 },
      thumbnail: { width: 100, height: 100, quality: 70 }
    };

    // Procesar imagen original y obtener metadatos
    const imageInfo = await sharp(buffer).metadata();
    console.log(`📸 Procesando imagen: ${originalName} (${imageInfo.width}x${imageInfo.height})`);

    // Generar todas las variaciones
    for (const [sizeName, config] of Object.entries(sizes)) {
      let sharpInstance = sharp(buffer);

      // Aplicar redimensionado si es necesario
      if (config.width && config.height) {
        sharpInstance = sharpInstance.resize(config.width, config.height, {
          fit: 'cover',
          position: 'center'
        });
      } else if (config.width || config.height) {
        sharpInstance = sharpInstance.resize(config.width, config.height, {
          fit: 'inside',
          withoutEnlargement: true
        });
      }

      // Optimizar y guardar
      const finalFileName = sizeName === 'original' ? fileName : 
        fileName.replace(/(\.[^.]+)$/, `_${sizeName}$1`);
      
      const filePath = path.join(STORAGE_CONFIG.baseDir, STORAGE_CONFIG.patients.profiles, finalFileName);
      
      await sharpInstance
        .jpeg({ quality: config.quality, progressive: true })
        .png({ quality: config.quality, progressive: true })
        .webp({ quality: config.quality })
        .toFile(filePath);

      results[sizeName] = {
        filename: finalFileName,
        path: `/uploads/${STORAGE_CONFIG.patients.profiles}/${finalFileName}`,
        size: sizeName,
        dimensions: config.width && config.height ? `${config.width}x${config.height}` : 'original'
      };
    }

    console.log(`✅ Imagen procesada exitosamente: ${Object.keys(results).length} variaciones`);

    return {
      success: true,
      originalName,
      patientId,
      variations: results,
      metadata: {
        originalWidth: imageInfo.width,
        originalHeight: imageInfo.height,
        format: imageInfo.format,
        size: buffer.length,
        uploadDate: new Date().toISOString()
      }
    };

  } catch (error) {
    console.error('Error procesando imagen:', error);
    throw error;
  }
};

// Eliminar archivos de imagen
const deleteImageFiles = async (imageData) => {
  try {
    if (imageData && imageData.variations) {
      const deletePromises = Object.values(imageData.variations).map(async (variation) => {
        try {
          const fullPath = path.join(STORAGE_CONFIG.baseDir, variation.path.replace('/uploads/', ''));
          await fs.unlink(fullPath);
          console.log(`🗑️ Archivo eliminado: ${variation.filename}`);
        } catch (error) {
          console.warn(`⚠️ No se pudo eliminar archivo: ${variation.filename}`, error.message);
        }
      });

      await Promise.all(deletePromises);
      return { success: true, deletedCount: deletePromises.length };
    }
  } catch (error) {
    console.error('Error eliminando archivos:', error);
    throw error;
  }
};

// Validar que el archivo existe
const fileExists = async (filePath) => {
  try {
    await fs.access(path.join(STORAGE_CONFIG.baseDir, filePath.replace('/uploads/', '')));
    return true;
  } catch {
    return false;
  }
};

// Obtener información de un archivo
const getFileInfo = async (filePath) => {
  try {
    const fullPath = path.join(STORAGE_CONFIG.baseDir, filePath.replace('/uploads/', ''));
    const stats = await fs.stat(fullPath);
    
    return {
      exists: true,
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime
    };
  } catch {
    return { exists: false };
  }
};

// Limpiar archivos temporales antiguos (más de 1 hora)
const cleanTempFiles = async () => {
  try {
    const tempDir = path.join(STORAGE_CONFIG.baseDir, STORAGE_CONFIG.temp);
    const files = await fs.readdir(tempDir);
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    let deletedCount = 0;

    for (const file of files) {
      try {
        const filePath = path.join(tempDir, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.birthtime.getTime() > oneHour) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      } catch (error) {
        console.warn(`⚠️ Error limpiando archivo temporal ${file}:`, error.message);
      }
    }

    if (deletedCount > 0) {
      console.log(`🧹 Archivos temporales limpiados: ${deletedCount}`);
    }

    return deletedCount;
  } catch (error) {
    console.error('Error limpiando archivos temporales:', error);
    return 0;
  }
};

// Obtener estadísticas de almacenamiento
const getStorageStats = async () => {
  try {
    const stats = {
      totalFiles: 0,
      totalSize: 0,
      byCategory: {
        profiles: { count: 0, size: 0 },
        thumbnails: { count: 0, size: 0 },
        gallery: { count: 0, size: 0 }
      }
    };

    for (const [category, folder] of Object.entries(STORAGE_CONFIG.patients)) {
      try {
        const dirPath = path.join(STORAGE_CONFIG.baseDir, folder);
        const files = await fs.readdir(dirPath);
        
        for (const file of files) {
          try {
            const filePath = path.join(dirPath, file);
            const fileStat = await fs.stat(filePath);
            
            stats.totalFiles++;
            stats.totalSize += fileStat.size;
            stats.byCategory[category].count++;
            stats.byCategory[category].size += fileStat.size;
          } catch (fileError) {
            console.warn(`⚠️ Error leyendo archivo ${file}:`, fileError.message);
          }
        }
      } catch (dirError) {
        console.warn(`⚠️ Error leyendo directorio ${folder}:`, dirError.message);
      }
    }

    return stats;
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    throw error;
  }
};

// Inicializar directorios al cargar el módulo
ensureDirectories().catch(console.error);

// Limpiar archivos temporales cada hora
setInterval(cleanTempFiles, 60 * 60 * 1000);

module.exports = {
  STORAGE_CONFIG,
  upload,
  processAndSaveImage,
  deleteImageFiles,
  fileExists,
  getFileInfo,
  cleanTempFiles,
  getStorageStats,
  ensureDirectories
};