const express = require('express');
const PatientImageController = require('../src/controllers/patientImageController');
const { 
  handleSingleImage, 
  handleMultipleImages, 
  validateImageContent, 
  logImageUpload, 
  cleanupBuffer 
} = require('../src/middleware/imageHandler');
const { sanitizeStrings } = require('../src/middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/patients/:id/images/profile
 * @desc    Subir o actualizar foto de perfil del paciente
 * @access  Private (admin only in future)
 * @params  id: number (patient ID)
 * @body    FormData with 'image' field containing image file
 */
router.post('/:id/images/profile',
  sanitizeStrings,
  handleSingleImage('image'),
  validateImageContent,
  logImageUpload,
  PatientImageController.uploadProfileImage,
  cleanupBuffer
);

/**
 * @route   POST /api/patients/:id/images/gallery
 * @desc    Subir múltiples imágenes a la galería del paciente
 * @access  Private (admin only in future)
 * @params  id: number (patient ID)
 * @body    FormData with 'images' field containing multiple image files
 */
router.post('/:id/images/gallery',
  sanitizeStrings,
  handleMultipleImages('images', 5), // Máximo 5 imágenes por vez
  validateImageContent,
  logImageUpload,
  PatientImageController.uploadGalleryImages,
  cleanupBuffer
);

/**
 * @route   GET /api/patients/:id/images
 * @desc    Obtener todas las imágenes del paciente (perfil + galería)
 * @access  Public
 * @params  id: number (patient ID)
 */
router.get('/:id/images',
  PatientImageController.getPatientImages
);

/**
 * @route   DELETE /api/patients/:id/images/profile
 * @desc    Eliminar foto de perfil del paciente
 * @access  Private (admin only in future)
 * @params  id: number (patient ID)
 */
router.delete('/:id/images/profile',
  sanitizeStrings,
  logImageUpload,
  PatientImageController.deleteProfileImage
);

/**
 * @route   DELETE /api/patients/:id/images/gallery/:imageId
 * @desc    Eliminar imagen específica de la galería del paciente
 * @access  Private (admin only in future)
 * @params  id: number (patient ID), imageId: string (gallery image ID)
 */
router.delete('/:id/images/gallery/:imageId',
  sanitizeStrings,
  logImageUpload,
  PatientImageController.deleteGalleryImage
);

/**
 * @route   GET /api/patients/images/stats
 * @desc    Obtener estadísticas del sistema de imágenes
 * @access  Private (admin only in future)
 */
router.get('/images/stats',
  PatientImageController.getImageStats
);

// Ruta de prueba para verificar configuración
router.get('/images/test', (req, res) => {
  res.json({
    success: true,
    message: 'Sistema de imágenes funcionando correctamente',
    endpoints: {
      uploadProfile: 'POST /api/patients/:id/images/profile',
      uploadGallery: 'POST /api/patients/:id/images/gallery',
      getImages: 'GET /api/patients/:id/images',
      deleteProfile: 'DELETE /api/patients/:id/images/profile',
      deleteGalleryImage: 'DELETE /api/patients/:id/images/gallery/:imageId',
      getStats: 'GET /api/patients/images/stats'
    },
    requirements: {
      profileUpload: 'Form data with "image" field',
      galleryUpload: 'Form data with "images" field (max 5 files)',
      maxFileSize: '5MB per file',
      allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
      minDimensions: '100x100px',
      maxDimensions: '4000x4000px'
    }
  });
});

module.exports = router;