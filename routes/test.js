const express = require('express');
const testController = require('../controllers/testController');
const verificarToken = require('../middleware/autenticacion');

const router = express.Router();

/**
 * @route   POST /api/test/submit
 * @desc    Enviar respuestas del test y obtener resultado
 * @access  Private
 * @body    { respuestas: [{ id_pregunta, valor }, ...] }
 */
router.post('/submit', verificarToken, testController.enviarTest);

/**
 * @route   GET /api/test/resultados/:id_usuario
 * @desc    Obtener todos los resultados de un usuario
 * @access  Private
 */
router.get('/resultados/:id_usuario', verificarToken, testController.obtenerResultadosUsuario);

/**
 * @route   GET /api/test/resultado/:id_resultado
 * @desc    Obtener un resultado específico
 * @access  Private
 */
router.get('/resultado/:id_resultado', verificarToken, testController.obtenerResultadoPorId);

module.exports = router;
