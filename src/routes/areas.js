const express = require('express');
const AreaController = require('../controllers/areaController');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/areas
 * @desc    Obtener todas las áreas con filtros opcionales
 * @access  Public
 * @query   {
 *   active?: boolean,
 *   withStats?: boolean,
 *   withPatients?: boolean,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/', sanitizeStrings, AreaController.getAllAreas);

/**
 * @route   GET /api/areas/stats
 * @desc    Obtener estadísticas generales de todas las áreas
 * @access  Public
 */
router.get('/stats', AreaController.getAllAreasStats);

/**
 * @route   GET /api/areas/popular
 * @desc    Obtener áreas más populares (con más pacientes)
 * @access  Public
 * @query   limit?: number
 */
router.get('/popular', AreaController.getPopularAreas);

/**
 * @route   GET /api/areas/compare
 * @desc    Comparar estadísticas de múltiples áreas
 * @access  Public
 * @query   ids: string (comma-separated area IDs)
 */
router.get('/compare', AreaController.compareAreas);

/**
 * @route   GET /api/areas/search
 * @desc    Buscar áreas
 * @access  Public
 * @query   {
 *   q: string,
 *   active?: boolean,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/search', sanitizeStrings, AreaController.searchAreas);

/**
 * @route   GET /api/areas/:id/stats
 * @desc    Obtener estadísticas de un área específica
 * @access  Public
 * @params  id: number
 */
router.get('/:id/stats', AreaController.getAreaStats);

/**
 * @route   GET /api/areas/:id/patients
 * @desc    Obtener pacientes de un área específica
 * @access  Public
 * @params  id: number
 * @query   {
 *   available?: boolean,
 *   branch?: number,
 *   gender?: string,
 *   minAge?: number,
 *   maxAge?: number,
 *   department?: number,
 *   municipality?: number,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/:id/patients', AreaController.getAreaPatients);

/**
 * @route   GET /api/areas/:id
 * @desc    Obtener un área específica por ID
 * @access  Public
 * @params  id: number
 * @query   withStats?: boolean, withPatients?: boolean
 */
router.get('/:id', AreaController.getAreaById);

module.exports = router;