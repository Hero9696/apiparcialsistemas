const express = require('express');
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { sanitizeStrings } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Registrar nuevo donador
 * @access  Public
 * @body    {
 *   email: string,
 *   username: string,
 *   password: string,
 *   confirmPassword: string,
 *   firstName: string,
 *   lastName: string,
 *   country?: string,
 *   zipCode?: string,
 *   state?: string,
 *   address?: string,
 *   city?: string,
 *   phone?: string,
 *   mobile?: string,
 *   title?: string,
 *   unit?: string
 * }
 */
router.post('/register', sanitizeStrings, AuthController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión
 * @access  Public
 * @body    {
 *   emailOrUsername: string,
 *   password: string
 * }
 */
router.post('/login', sanitizeStrings, AuthController.login);

/**
 * @route   GET /api/auth/profile
 * @desc    Obtener perfil del donador autenticado
 * @access  Private
 * @header  Authorization: Bearer <token>
 */
router.get('/profile', authenticateToken, AuthController.getProfile);

/**
 * @route   GET /api/auth/donations
 * @desc    Obtener historial de donaciones del donador autenticado
 * @access  Private
 * @header  Authorization: Bearer <token>
 * @query   limit?: number (default: 10)
 */
router.get('/donations', authenticateToken, AuthController.getDonationHistory);

/**
 * @route   GET /api/auth/verify
 * @desc    Verificar si el token JWT es válido
 * @access  Private
 * @header  Authorization: Bearer <token>
 */
router.get('/verify', authenticateToken, AuthController.verifyToken);

module.exports = router;