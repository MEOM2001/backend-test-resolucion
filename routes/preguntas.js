const express = require('express');
const preguntasController = require('../controllers/preguntasController');
const verificarToken = require('../middleware/autenticacion');

const router = express.Router();

/**
 * @route   GET /api/preguntas
 * @desc    Obtener todas las preguntas (37)
 * @access  Private
 */
router.get('/', verificarToken, preguntasController.obtenerTodas);

/**
 * @route   GET /api/preguntas/:id
 * @desc    Obtener una pregunta específica
 * @access  Private
 */
router.get('/:id', verificarToken, preguntasController.obtenerPorId);

module.exports = router;
