const express = require('express');
const DonationController = require('../controllers/donationController');
const { sanitizeStrings } = require('../middleware/validation');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/donations/quick
 * @desc    Procesar donación rápida (desde landing page)
 * @access  Public
 * @body    {
 *   amount: number,
 *   currency?: string,
 *   donorName: string,
 *   donorEmail: string,
 *   donorPhone?: string,
 *   donorCountry?: string,
 *   message?: string,
 *   paymentMethod?: string
 * }
 */
router.post('/quick', sanitizeStrings, DonationController.quickDonation);

/**
 * @route   POST /api/donations
 * @desc    Procesar donación completa (con selección de paciente opcional)
 * @access  Public
 * @body    {
 *   amount: number,
 *   currency?: string,
 *   donorData: {
 *     name: string,
 *     lastname?: string,
 *     email: string,
 *     phone?: string,
 *     country?: string,
 *     message?: string
 *   },
 *   patientId?: number,
 *   donationType?: 'general' | 'patient',
 *   paymentMethod?: string,
 *   notes?: string,
 *   isRecurring?: boolean,
 *   recurringFrequency?: string
 * }
 */
router.post('/', sanitizeStrings, optionalAuth, DonationController.createDonation);

/**
 * @route   GET /api/donations
 * @desc    Obtener todas las donaciones con filtros opcionales
 * @access  Public
 * @query   {
 *   type?: string,
 *   dateFrom?: string,
 *   dateTo?: string,
 *   minAmount?: number,
 *   maxAmount?: number,
 *   currency?: string,
 *   patientId?: number,
 *   donorId?: number,
 *   country?: string,
 *   paymentMethod?: string,
 *   status?: string,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/', sanitizeStrings, DonationController.getAllDonations);

/**
 * @route   GET /api/donations/stats
 * @desc    Obtener estadísticas de donaciones
 * @access  Public
 * @query   {
 *   dateFrom?: string,
 *   dateTo?: string,
 *   groupBy?: 'day' | 'week' | 'month' | 'year',
 *   currency?: string
 * }
 */
router.get('/stats', DonationController.getDonationStats);

/**
 * @route   GET /api/donations/patient/:patientId
 * @desc    Obtener donaciones por paciente específico
 * @access  Public
 * @params  patientId: number
 * @query   {
 *   dateFrom?: string,
 *   dateTo?: string,
 *   limit?: number,
 *   offset?: number
 * }
 */
router.get('/patient/:patientId', DonationController.getDonationsByPatient);

/**
 * @route   GET /api/donations/:id
 * @desc    Obtener una donación específica por ID
 * @access  Public
 * @params  id: number
 */
router.get('/:id', DonationController.getDonationById);

/**
 * @route   PUT /api/donations/:id
 * @desc    Actualizar una donación (notas, estado)
 * @access  Private (admin only in future)
 * @params  id: number
 * @body    {
 *   notes?: string,
 *   status?: string
 * }
 */
router.put('/:id', sanitizeStrings, DonationController.updateDonation);

module.exports = router;