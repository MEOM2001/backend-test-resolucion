# API REST - Test de Resolución de Problemas

API RESTful desarrollada con Node.js + Express para procesar un test psicométrico de 37 preguntas que identifica el perfil de resolución de problemas del usuario.

## 📋 Características

- ✅ Autenticación con JWT
- ✅ 4 modelos de BD (Usuario, Pregunta, Respuesta, Resultado)
- ✅ Procesamiento de test de 37 preguntas
- ✅ Cálculo automático de perfiles (Clarificador, Ideador, Desarrollador, Implementador)
- ✅ Historial de tests por usuario
- ✅ Encriptación de contraseñas con bcrypt
- ✅ Transacciones de BD para integridad de datos

## 🚀 Instalación y Configuración

### Requisitos
- Node.js (v14+)
- npm o yarn

### Pasos de instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Crear archivo .env (basado en .env.example)
cp .env.example .env

# 3. Sincronizar base de datos
npm run db:sync

# 4. Cargar preguntas iniciales (37)
npm run db:seed

# 5. Iniciar servidor
npm start

# O para desarrollo con nodemon
npm run dev
```

## 📊 Estructura de la Base de Datos

### Tabla: usuarios
```
- id (PK, INT)
- nombre (STRING)
- correo (STRING, UNIQUE)
- contrasena (STRING, encriptada)
- fecha_registro (DATE)
```

### Tabla: preguntas
```
- id (PK, INT)
- enunciado (TEXT)
- categoria (ENUM: A, B, C, D)
```

### Tabla: respuestas
```
- id (PK, INT)
- id_usuario (FK)
- id_pregunta (FK)
- valor (INT: 1-5)
```

### Tabla: resultados
```
- id (PK, INT)
- id_usuario (FK)
- total_a (INT)
- total_b (INT)
- total_c (INT)
- total_d (INT)
- puntaje_total (INT)
- perfil_final (ENUM: Clarificador, Ideador, Desarrollador, Implementador)
- fecha_test (DATE)
```

## 🔌 Endpoints de la API

### Autenticación

#### POST /api/auth/register
Registrar un nuevo usuario

**Request:**
```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "contrasena": "password123"
}
```

**Response (201):**
```json
{
  "mensaje": "Usuario registrado exitosamente",
  "usuario": {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST /api/auth/login
Iniciar sesión

**Request:**
```json
{
  "correo": "juan@example.com",
  "contrasena": "password123"
}
```

**Response (200):**
```json
{
  "mensaje": "Login exitoso",
  "usuario": {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Preguntas

#### GET /api/preguntas
Obtener todas las preguntas (37)

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "total": 37,
  "preguntas": [
    {
      "id": 1,
      "enunciado": "Tendría a recopilar más información...",
      "categoria": "A"
    },
    ...
  ]
}
```

#### GET /api/preguntas/:id
Obtener una pregunta específica

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "id": 1,
  "enunciado": "Tendría a recopilar más información...",
  "categoria": "A"
}
```

### Test

#### POST /api/test/submit
Enviar respuestas del test (ENDPOINT MÁS IMPORTANTE)

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "respuestas": [
    { "id_pregunta": 1, "valor": 5 },
    { "id_pregunta": 2, "valor": 4 },
    { "id_pregunta": 3, "valor": 3 },
    ...
    { "id_pregunta": 37, "valor": 4 }
  ]
}
```

**Response (200):**
```json
{
  "mensaje": "Test enviado y procesado exitosamente",
  "resultado": {
    "id": 1,
    "totales": {
      "A": 42,
      "B": 38,
      "C": 35,
      "D": 40
    },
    "puntaje_total": 155,
    "perfil_final": "Clarificador",
    "fecha_test": "2026-02-25T14:30:00.000Z"
  }
}
```

**Notas:**
- Debe incluir exactamente 37 respuestas
- Cada respuesta debe tener `id_pregunta` y `valor` (1-5)
- El sistema calcula automáticamente:
  - Totales por categoría
  - Puntaje total
  - Perfil final (la categoría con mayor puntuación)
- Las respuestas se guardan en BD para auditoría

#### GET /api/test/resultados/:id_usuario
Obtener todos los tests de un usuario

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "id_usuario": 1,
  "total_tests": 3,
  "resultados": [
    {
      "id": 1,
      "total_a": 42,
      "total_b": 38,
      "total_c": 35,
      "total_d": 40,
      "puntaje_total": 155,
      "perfil_final": "Clarificador",
      "fecha_test": "2026-02-25T14:30:00.000Z"
    },
    ...
  ]
}
```

#### GET /api/test/resultado/:id_resultado
Obtener un resultado específico

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "id": 1,
  "id_usuario": 1,
  "total_a": 42,
  "total_b": 38,
  "total_c": 35,
  "total_d": 40,
  "puntaje_total": 155,
  "perfil_final": "Clarificador",
  "fecha_test": "2026-02-25T14:30:00.000Z",
  "Usuario": {
    "id": 1,
    "nombre": "Juan Pérez",
    "correo": "juan@example.com"
  }
}
```

## 🔒 Seguridad

- **Contraseñas**: Encriptadas con bcrypt (10 rounds)
- **Autenticación**: JWT con expiración en 7 días
- **Control de Acceso**: Los usuarios solo pueden ver sus propios resultados
- **Validación**: Validación de entrada en todos los endpoints
- **Transacciones**: Uso de transacciones DB para operaciones críticas

## 📝 Perfiles de Resolución de Problemas

### A - Clarificador
Experto en análisis y clarificación de problemas. Recoge información, realiza preguntas penetrantes y asegura que todos entiendan el problema antes de actuar.

### B - Ideador
Generador de ideas creativas e innovadoras. Ve posibilidades, piensa fuera de la caja y propone soluciones originales.

### C - Desarrollador
Convierte ideas en planes de acción. Adaptable, flexible y experto en gestionar proyectos desde la concepción hasta la implementación.

### D - Implementador
Ejecutor confiable y metódico. Sigue procesos establecidos, completa tareas con precisión y garantiza resultados.

## 🧪 Testing de la API

### Con cURL

```bash
# 1. Registrar usuario
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "contrasena": "password123"
  }'

# 2. Obtener token (login)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "juan@example.com",
    "contrasena": "password123"
  }'

# 3. Obtener preguntas (usa el TOKEN del paso anterior)
curl -H "Authorization: Bearer TOKEN_AQUI" \
  http://localhost:3000/api/preguntas

# 4. Enviar test
curl -X POST http://localhost:3000/api/test/submit \
  -H "Authorization: Bearer TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "respuestas": [
      {"id_pregunta": 1, "valor": 5},
      {"id_pregunta": 2, "valor": 4},
      ...
      {"id_pregunta": 37, "valor": 4}
    ]
  }'
```

### Con Postman

1. Importar colección (próximamente disponible)
2. Configurar variables de entorno
3. Ejecutar requests en orden

## 📁 Estructura del Proyecto

```
Backend/
├── config/
│   ├── database.js        # Configuración de Sequelize
│   └── auth.js           # Configuración de JWT
├── controllers/
│   ├── authController.js  # Lógica de autenticación
│   ├── preguntasController.js
│   └── testController.js  # Lógica principal del test
├── models/
│   ├── index.js
│   ├── Usuario.js
│   ├── Pregunta.js
│   ├── Respuesta.js
│   └── Resultado.js
├── routes/
│   ├── auth.js
│   ├── preguntas.js
│   └── test.js
├── middleware/
│   └── autenticacion.js   # Verificación de JWT
├── scripts/
│   ├── syncDb.js         # Sincronizar BD
│   └── seedDatabase.js   # Cargar preguntas
├── app.js               # Configuración de Express
├── index.js             # Punto de entrada
├── package.json
├── .env                 # Variables de entorno
└── .env.example
```

## 🔧 Variables de Entorno

```
PORT=3000
NODE_ENV=development
JWT_SECRET=tu_secreto_muy_seguro
JWT_EXPIRE=7d
```

## 📚 Tecnologías Utilizadas

- **Node.js** - Runtime
- **Express** - Framework web
- **Sequelize** - ORM
- **SQLite3** - Base de datos (desarrollo)
- **bcryptjs** - Encriptación de contraseñas
- **jsonwebtoken** - Autenticación JWT
- **CORS** - Control de origen cruzado
- **dotenv** - Variables de entorno

## 🐛 Solución de Problemas

### Error: "Base de datos no sincronizada"
```bash
npm run db:sync
```

### Error: "No hay preguntas disponibles"
```bash
npm run db:seed
```

### Error: "Token inválido"
- Verifica que enviaste el token en el header `Authorization: Bearer {token}`
- Comprueba que el token no ha expirado (7 días)

### Error: "Puerto ya en uso"
```bash
# Cambiar en .env
PORT=3001
```

## 📞 Soporte

Para reportar bugs o sugerencias, contactar al equipo de desarrollo.

## 📄 Licencia

MIT

---

**Última actualización:** Febrero 2026
