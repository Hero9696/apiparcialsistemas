const express = require('express');
const PatientPhotoController = require('../controllers/patientPhotoController');
const { 
  handleSinglePhoto, 
  validatePhotoContent, 
  logPhotoUpload 
} = require('../middleware/photoHandler');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/patients/:id/photo
 * @desc    Subir foto del paciente (guarda solo el path en la BD)
 * @access  Private (admin only in future)
 * @params  id: number (patient ID)
 * @body    FormData with 'photo' field containing image file
 */
router.post('/:id/photo',
  sanitizeStrings,
  handleSinglePhoto('photo'),
  validatePhotoContent,
  logPhotoUpload,
  PatientPhotoController.uploadPhoto
);

/**
 * @route   GET /api/patients/:id/photo
 * @desc    Obtener información de la foto del paciente
 * @access  Public
 * @params  id: number (patient ID)
 */
router.get('/:id/photo',
  PatientPhotoController.getPhoto
);

/**
 * @route   DELETE /api/patients/:id/photo
 * @desc    Eliminar foto del paciente
 * @access  Private (admin only in future)
 * @params  id: number (patient ID)
 */
router.delete('/:id/photo',
  sanitizeStrings,
  logPhotoUpload,
  PatientPhotoController.deletePhoto
);

/**
 * @route   GET /api/patients/photos/test
 * @desc    Endpoint de prueba para verificar que las rutas funcionan
 * @access  Public
 */
router.get('/photos/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Rutas de fotos funcionando correctamente',
    endpoints: {
      upload: 'POST /api/patients/:id/photo',
      get: 'GET /api/patients/:id/photo',
      delete: 'DELETE /api/patients/:id/photo'
    },
    timestamp: new Date().toISOString()
  });
});

module.exports = router;