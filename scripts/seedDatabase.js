require('dotenv').config();
const db = require('../models');

const preguntasData = [
  // Categoría A - Clarificador (1-10)
  { enunciado: 'Tendría a recopilar más información antes de tomar una decisión', categoria: 'A' },
  { enunciado: 'Me gusta analizar los problemas a fondo antes de actuar', categoria: 'A' },
  { enunciado: 'Prefiero hacer preguntas para entender mejor la situación', categoria: 'A' },
  { enunciado: 'Deseo obtener todos los datos relevantes ante un nuevo desafío', categoria: 'A' },
  { enunciado: 'Soy meticuloso al revisar los detalles de un proyecto', categoria: 'A' },
  { enunciado: 'Me siento incómodo con la ambigüedad en las instrucciones', categoria: 'A' },
  { enunciado: 'Busco entender las raíces de un problema', categoria: 'A' },
  { enunciado: 'Me gusta documentar procesos para referencia futura', categoria: 'A' },
  { enunciado: 'Prefiero investigar antes de implementar soluciones', categoria: 'A' },
  { enunciado: 'Valoro la precisión y la exactitud en el trabajo', categoria: 'A' },

  // Categoría B - Ideador (11-20)
  { enunciado: 'Disfruto generando ideas creativas y soluciones innovadoras', categoria: 'B' },
  { enunciado: 'A menudo veo posibilidades donde otros ven obstáculos', categoria: 'B' },
  { enunciado: 'Me atrae explorar nuevas formas de hacer las cosas', categoria: 'B' },
  { enunciado: 'Puedo generar múltiples alternativas rápidamente', categoria: 'B' },
  { enunciado: 'Me emociona el pensamiento no convencional', categoria: 'B' },
  { enunciado: 'Soy un pensador fuera de la caja', categoria: 'B' },
  { enunciado: 'Disfruto de sesiones de lluvia de ideas', categoria: 'B' },
  { enunciado: 'A menudo tengo epifanías repentinas sobre soluciones', categoria: 'B' },
  { enunciado: 'Me gusta romper reglas establecidas cuando es necesario', categoria: 'B' },
  { enunciado: 'Veo el potencial en ideas aparentemente imposibles', categoria: 'B' },

  // Categoría C - Desarrollador (21-30)
  { enunciado: 'Me enfoco en convertir ideas en acciones concretas', categoria: 'C' },
  { enunciado: 'Soy bueno organizando planes y recursos', categoria: 'C' },
  { enunciado: 'Disfruto construyendo y desarrollando soluciones', categoria: 'C' },
  { enunciado: 'Puedo adaptar y mejorar las ideas de otros', categoria: 'C' },
  { enunciado: 'Soy flexible cuando necesito ajustar mis planes', categoria: 'C' },
  { enunciado: 'Trabajo bien bajo presión y con plazos', categoria: 'C' },
  { enunciado: 'Me gusta probar y evaluar diferentes enfoques', categoria: 'C' },
  { enunciado: 'Soy buen gestor de proyectos', categoria: 'C' },
  { enunciado: 'Disfruto mentorear a otros en nuevas habilidades', categoria: 'C' },
  { enunciado: 'Puedo ver el camino desde la idea hasta la ejecución', categoria: 'C' },

  // Categoría D - Implementador (31-37)
  { enunciado: 'Prefiero un plan claro antes de comenzar a trabajar', categoria: 'D' },
  { enunciado: 'Soy confiable para completar las tareas asignadas', categoria: 'D' },
  { enunciado: 'Trabajo metódicamente siguiendo un sistema establecido', categoria: 'D' },
  { enunciado: 'Me enfoco en cumplir objetivos y entregar resultados', categoria: 'D' },
  { enunciado: 'Soy ordenado y organizado en mi trabajo', categoria: 'D' },
  { enunciado: 'Ejecuto con precisión lo que se me pide', categoria: 'D' },
  { enunciado: 'Prefiero procedimientos probados antes que experimentar', categoria: 'D' }
];

const cargarPreguntas = async () => {
  try {
    console.log('Sincronizando base de datos...');
    await db.sequelize.sync({ alter: true });
    console.log('✓ Base de datos sincronizada');

    // Verificar si ya existen preguntas
    const totalPreguntas = await db.Pregunta.count();
    if (totalPreguntas > 0) {
      console.log(`⚠ Ya existen ${totalPreguntas} preguntas en la BD`);
      console.log('¿Deseas continuar con la carga? (Esto puede duplicar datos)');
      // Para este ejemplo, continuaremos
    }

    console.log('Cargando preguntas...');
    await db.Pregunta.bulkCreate(preguntasData);
    console.log(`✓ ${preguntasData.length} preguntas cargadas exitosamente`);

    // Mostrar resumen
    const categorias = { A: 0, B: 0, C: 0, D: 0 };
    preguntasData.forEach(p => {
      categorias[p.categoria]++;
    });

    console.log('\nResumen de preguntas cargadas:');
    console.log(`  Categoría A (Clarificador): ${categorias.A}`);
    console.log(`  Categoría B (Ideador): ${categorias.B}`);
    console.log(`  Categoría C (Desarrollador): ${categorias.C}`);
    console.log(`  Categoría D (Implementador): ${categorias.D}`);
    console.log(`  Total: ${preguntasData.length}`);

    process.exit(0);
  } catch (error) {
    console.error('✗ Error al cargar preguntas:', error);
    process.exit(1);
  }
};

cargarPreguntas();
