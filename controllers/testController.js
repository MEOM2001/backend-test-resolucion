const db = require('../models');
const { sequelize } = db;

const testController = {
  // Enviar respuestas del test
  enviarTest: async (req, res) => {
    try {
      const { respuestas } = req.body;
      const idUsuario = req.usuario.id;

      // Validar que se proporcione un array de respuestas
      if (!Array.isArray(respuestas)) {
        return res.status(400).json({
          error: 'Las respuestas deben ser un array'
        });
      }

      // Validar que haya exactamente 37 respuestas
      if (respuestas.length !== 37) {
        return res.status(400).json({
          error: `Se esperan 37 respuestas, se recibieron ${respuestas.length}`
        });
      }

      // Validar estructura de respuestas
      for (let i = 0; i < respuestas.length; i++) {
        const respuesta = respuestas[i];
        if (!respuesta.id_pregunta || respuesta.valor === undefined) {
          return res.status(400).json({
            error: `Respuesta ${i + 1} inválida. Debe contener id_pregunta y valor`
          });
        }
        if (respuesta.valor < 1 || respuesta.valor > 5) {
          return res.status(400).json({
            error: `Respuesta ${i + 1}: El valor debe estar entre 1 y 5`
          });
        }
      }

      // Iniciar transacción
      const transaction = await sequelize.transaction();

      try {
        // Obtener las preguntas para conocer sus categorías
        const preguntas = await db.Pregunta.findAll({
          where: {
            id: respuestas.map(r => r.id_pregunta)
          }
        });

        // Crear un mapa de pregunta -> categoría
        const preguntasMap = {};
        preguntas.forEach(p => {
          preguntasMap[p.id] = p.categoria;
        });

        // Validar que todas las preguntas existan
        if (preguntas.length !== 37) {
          await transaction.rollback();
          return res.status(400).json({
            error: 'No todas las preguntas solicitadas existen en la base de datos'
          });
        }

        // Calcular totales por categoría
        let totales = {
          A: 0,
          B: 0,
          C: 0,
          D: 0
        };

        // Guardar respuestas y calcular totales
        const respuestasGuardadas = [];
        for (const respuesta of respuestas) {
          const categoria = preguntasMap[respuesta.id_pregunta];
          totales[categoria] += respuesta.valor;

          // Guardar en BD
          const respuestaGuardada = await db.Respuesta.create({
            id_usuario: idUsuario,
            id_pregunta: respuesta.id_pregunta,
            valor: respuesta.valor
          }, { transaction });

          respuestasGuardadas.push(respuestaGuardada);
        }

        // Calcular puntaje total
        const puntajeTotal = totales.A + totales.B + totales.C + totales.D;

        // Determinar el perfil final (el que tiene el puntaje más alto)
        const perfiles = {
          A: { nombre: 'Clarificador', total: totales.A },
          B: { nombre: 'Ideador', total: totales.B },
          C: { nombre: 'Desarrollador', total: totales.C },
          D: { nombre: 'Implementador', total: totales.D }
        };

        // Encontrar el perfil con el mayor puntaje
        let perfilFinal = 'Clarificador';
        let maxPuntaje = totales.A;

        Object.entries(perfiles).forEach(([clave, { nombre, total }]) => {
          if (total > maxPuntaje) {
            maxPuntaje = total;
            perfilFinal = nombre;
          }
        });

        // Guardar resultado
        const resultado = await db.Resultado.create({
          id_usuario: idUsuario,
          total_a: totales.A,
          total_b: totales.B,
          total_c: totales.C,
          total_d: totales.D,
          puntaje_total: puntajeTotal,
          perfil_final: perfilFinal,
          fecha_test: new Date()
        }, { transaction });

        // Confirmar transacción
        await transaction.commit();

        // Retornar resultado
        return res.status(200).json({
          mensaje: 'Test enviado y procesado exitosamente',
          resultado: {
            id: resultado.id,
            totales: {
              A: totales.A,
              B: totales.B,
              C: totales.C,
              D: totales.D
            },
            puntaje_total: puntajeTotal,
            perfil_final: perfilFinal,
            fecha_test: resultado.fecha_test
          }
        });
      } catch (innerError) {
        await transaction.rollback();
        throw innerError;
      }
    } catch (error) {
      console.error('Error al procesar test:', error);
      return res.status(500).json({
        error: 'Error al procesar el test',
        detalles: error.message
      });
    }
  },

  // Obtener resultados de un usuario
  obtenerResultadosUsuario: async (req, res) => {
    try {
      const { id_usuario } = req.params;

      // Validar que el usuario solo pueda ver sus propios resultados
      if (parseInt(id_usuario) !== req.usuario.id) {
        return res.status(403).json({
          error: 'No tienes permiso para ver los resultados de otro usuario'
        });
      }

      // Verificar que el usuario existe
      const usuario = await db.Usuario.findByPk(id_usuario);
      if (!usuario) {
        return res.status(404).json({
          error: 'Usuario no encontrado'
        });
      }

      // Obtener todos los resultados del usuario
      const resultados = await db.Resultado.findAll({
        where: { id_usuario },
        order: [['fecha_test', 'DESC']]
      });

      return res.status(200).json({
        id_usuario,
        total_tests: resultados.length,
        resultados: resultados
      });
    } catch (error) {
      console.error('Error al obtener resultados:', error);
      return res.status(500).json({
        error: 'Error al obtener resultados',
        detalles: error.message
      });
    }
  },

  // Obtener un resultado específico
  obtenerResultadoPorId: async (req, res) => {
    try {
      const { id_resultado } = req.params;

      const resultado = await db.Resultado.findByPk(id_resultado, {
        include: [
          {
            model: db.Usuario,
            attributes: ['id', 'nombre', 'correo']
          }
        ]
      });

      if (!resultado) {
        return res.status(404).json({
          error: 'Resultado no encontrado'
        });
      }

      // Validar permisos
      if (resultado.id_usuario !== req.usuario.id) {
        return res.status(403).json({
          error: 'No tienes permiso para ver este resultado'
        });
      }

      return res.status(200).json(resultado);
    } catch (error) {
      console.error('Error al obtener resultado:', error);
      return res.status(500).json({
        error: 'Error al obtener resultado',
        detalles: error.message
      });
    }
  }
};

module.exports = testController;
