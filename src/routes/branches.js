const express = require('express');
const BranchController = require('../controllers/branchController');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/branches
 * @desc    Obtener todas las sucursales con filtros opcionales
 * @access  Public
 * @query   {
 *   active?: boolean,
 *   department?: number,
 *   municipality?: number,
 *   withStats?: boolean,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/', sanitizeStrings, BranchController.getAllBranches);

/**
 * @route   GET /api/branches/stats
 * @desc    Obtener estadísticas generales de todas las sucursales
 * @access  Public
 */
router.get('/stats', BranchController.getAllBranchesStats);

/**
 * @route   GET /api/branches/search
 * @desc    Buscar sucursales
 * @access  Public
 * @query   {
 *   q: string,
 *   department?: number,
 *   municipality?: number,
 *   active?: boolean,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/search', sanitizeStrings, BranchController.searchBranches);

/**
 * @route   GET /api/branches/department/:departmentId
 * @desc    Obtener sucursales por departamento
 * @access  Public
 * @params  departmentId: number
 * @query   active?: boolean, limit?: number, offset?: number
 */
router.get('/department/:departmentId', BranchController.getBranchesByDepartment);

/**
 * @route   GET /api/branches/:id/stats
 * @desc    Obtener estadísticas de una sucursal específica
 * @access  Public
 * @params  id: number
 */
router.get('/:id/stats', BranchController.getBranchStats);

/**
 * @route   GET /api/branches/:id/patients
 * @desc    Obtener pacientes de una sucursal específica
 * @access  Public
 * @params  id: number
 * @query   {
 *   available?: boolean,
 *   area?: number,
 *   gender?: string,
 *   minAge?: number,
 *   maxAge?: number,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/:id/patients', BranchController.getBranchPatients);

/**
 * @route   GET /api/branches/:id
 * @desc    Obtener una sucursal específica por ID
 * @access  Public
 * @params  id: number
 * @query   withStats?: boolean
 */
router.get('/:id', BranchController.getBranchById);

module.exports = router;