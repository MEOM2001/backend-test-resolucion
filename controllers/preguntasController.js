const db = require('../models');

const preguntasController = {
  // Obtener todas las preguntas (37 disponibles)
  obtenerTodas: async (req, res) => {
    try {
      const preguntas = await db.Pregunta.findAll({
        order: [['id', 'ASC']]
      });

      if (preguntas.length === 0) {
        return res.status(404).json({
          error: 'No hay preguntas disponibles'
        });
      }

      return res.status(200).json({
        total: preguntas.length,
        preguntas: preguntas
      });
    } catch (error) {
      console.error('Error al obtener preguntas:', error);
      return res.status(500).json({
        error: 'Error al obtener preguntas',
        detalles: error.message
      });
    }
  },

  // Obtener una pregunta específica
  obtenerPorId: async (req, res) => {
    try {
      const { id } = req.params;

      const pregunta = await db.Pregunta.findByPk(id);

      if (!pregunta) {
        return res.status(404).json({
          error: 'Pregunta no encontrada'
        });
      }

      return res.status(200).json(pregunta);
    } catch (error) {
      console.error('Error al obtener pregunta:', error);
      return res.status(500).json({
        error: 'Error al obtener pregunta',
        detalles: error.message
      });
    }
  }
};

module.exports = preguntasController;
