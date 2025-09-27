const express = require('express');
const LocationController = require('../controllers/locationController');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/locations/departments
 * @desc    Obtener todos los departamentos
 * @access  Public
 * @query   withStats?: boolean, withMunicipalities?: boolean
 */
router.get('/departments', LocationController.getAllDepartments);

/**
 * @route   GET /api/locations/municipalities
 * @desc    Obtener todos los municipios con filtros opcionales
 * @access  Public
 * @query   {
 *   department?: number,
 *   withStats?: boolean,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/municipalities', LocationController.getAllMunicipalities);

/**
 * @route   GET /api/locations/stats
 * @desc    Obtener estadísticas geográficas generales
 * @access  Public
 */
router.get('/stats', LocationController.getLocationStats);

/**
 * @route   GET /api/locations/search
 * @desc    Buscar ubicaciones (departamentos y municipios)
 * @access  Public
 * @query   {
 *   q: string,
 *   type?: 'department' | 'municipality' | 'all',
 *   department?: number,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/search', sanitizeStrings, LocationController.searchLocations);

/**
 * @route   GET /api/locations/hierarchy
 * @desc    Obtener jerarquía completa (departamentos con municipios)
 * @access  Public
 * @query   withStats?: boolean
 */
router.get('/hierarchy', LocationController.getLocationHierarchy);

/**
 * @route   GET /api/locations/departments/:id/municipalities
 * @desc    Obtener municipios por departamento
 * @access  Public
 * @params  id: number (departmentId)
 * @query   withStats?: boolean, limit?: number, offset?: number
 */
router.get('/departments/:departmentId/municipalities', LocationController.getMunicipalitiesByDepartment);

/**
 * @route   GET /api/locations/departments/:id
 * @desc    Obtener un departamento específico
 * @access  Public
 * @params  id: number
 * @query   withStats?: boolean, withMunicipalities?: boolean
 */
router.get('/departments/:id', LocationController.getDepartmentById);

/**
 * @route   GET /api/locations/municipalities/:id
 * @desc    Obtener un municipio específico
 * @access  Public
 * @params  id: number
 * @query   withStats?: boolean
 */
router.get('/municipalities/:id', LocationController.getMunicipalityById);

module.exports = router;