const express = require('express');
const PatientController = require('../controllers/patientController');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/patients
 * @desc    Obtener todos los pacientes con filtros opcionales
 * @access  Public
 * @query   {
 *   available?: boolean,
 *   branch?: number,
 *   area?: number,
 *   gender?: string,
 *   minAge?: number,
 *   maxAge?: number,
 *   department?: number,
 *   municipality?: number,
 *   search?: string,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/', sanitizeStrings, PatientController.getAllPatients);

/**
 * @route   GET /api/patients/stats
 * @desc    Obtener estadísticas generales de pacientes
 * @access  Public
 */
router.get('/stats', PatientController.getPatientStats);

/**
 * @route   GET /api/patients/search
 * @desc    Buscar pacientes con filtros avanzados
 * @access  Public
 * @query   {
 *   q: string,
 *   branch?: number,
 *   area?: number,
 *   gender?: string,
 *   minAge?: number,
 *   maxAge?: number,
 *   department?: number,
 *   municipality?: number,
 *   available?: boolean,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/search', sanitizeStrings, PatientController.searchPatients);

/**
 * @route   GET /api/patients/branch/:branchId
 * @desc    Obtener pacientes por sucursal
 * @access  Public
 * @params  branchId: number
 * @query   limit?: number, offset?: number
 */
router.get('/branch/:branchId', PatientController.getPatientsByBranch);

/**
 * @route   GET /api/patients/:id/similar
 * @desc    Obtener pacientes similares a uno específico
 * @access  Public
 * @params  id: number
 * @query   limit?: number
 */
router.get('/:id/similar', PatientController.getSimilarPatients);

/**
 * @route   GET /api/patients/:id
 * @desc    Obtener un paciente específico por ID
 * @access  Public
 * @params  id: number
 */
router.get('/:id', PatientController.getPatientById);

/**
 * @route   PUT /api/patients/:id/photo
 * @desc    Actualizar foto de un paciente
 * @access  Private (admin only in future)
 * @params  id: number
 * @body    { photoUrl: string }
 */
router.put('/:id/photo', sanitizeStrings, PatientController.updatePatientPhoto);

module.exports = router;