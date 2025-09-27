const express = require('express');
const DonorController = require('../controllers/donorController');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   GET /api/donors
 * @desc    Obtener todos los donadores con filtros opcionales
 * @access  Public
 * @query   {
 *   active?: boolean,
 *   country?: string,
 *   withStats?: boolean,
 *   dateFrom?: string,
 *   dateTo?: string,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/', sanitizeStrings, DonorController.getAllDonors);

/**
 * @route   POST /api/donors
 * @desc    Crear nuevo donador
 * @access  Public
 * @body    {
 *   name: string,
 *   lastname?: string,
 *   email: string,
 *   phone?: string,
 *   country?: string,
 *   message?: string
 * }
 */
router.post('/', sanitizeStrings, DonorController.createDonor);

/**
 * @route   GET /api/donors/stats
 * @desc    Obtener estadísticas generales de donadores
 * @access  Public
 */
router.get('/stats', DonorController.getAllDonorsStats);

/**
 * @route   GET /api/donors/search
 * @desc    Buscar donadores
 * @access  Public
 * @query   {
 *   q: string,
 *   country?: string,
 *   dateFrom?: string,
 *   dateTo?: string,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/search', sanitizeStrings, DonorController.searchDonors);

/**
 * @route   GET /api/donors/country/:country
 * @desc    Obtener donadores por país
 * @access  Public
 * @params  country: string
 * @query   limit?: number, offset?: number, withStats?: boolean
 */
router.get('/country/:country', DonorController.getDonorsByCountry);

/**
 * @route   GET /api/donors/:id/donations
 * @desc    Obtener donaciones de un donador específico
 * @access  Public
 * @params  id: number
 * @query   {
 *   dateFrom?: string,
 *   dateTo?: string,
 *   type?: string,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/:id/donations', DonorController.getDonorDonations);

/**
 * @route   GET /api/donors/:id/stats
 * @desc    Obtener estadísticas de un donador específico
 * @access  Public
 * @params  id: number
 */
router.get('/:id/stats', DonorController.getDonorStats);

/**
 * @route   GET /api/donors/:id
 * @desc    Obtener un donador específico por ID
 * @access  Public
 * @params  id: number
 * @query   withDonations?: boolean, withStats?: boolean
 */
router.get('/:id', DonorController.getDonorById);

/**
 * @route   PUT /api/donors/:id
 * @desc    Actualizar un donador
 * @access  Private (admin only in future)
 * @params  id: number
 * @body    {
 *   name?: string,
 *   lastname?: string,
 *   email?: string,
 *   phone?: string,
 *   country?: string,
 *   message?: string
 * }
 */
router.put('/:id', sanitizeStrings, DonorController.updateDonor);

module.exports = router;