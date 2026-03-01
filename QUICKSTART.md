# Guía de Inicio Rápido

## ⚡ Primeros pasos en 5 minutos

### 1. Instalar dependencias

```bash
cd Backend
npm install
```

### 2. Sincronizar base de datos

```bash
npm run db:sync
```

### 3. Cargar preguntas (37)

```bash
npm run db:seed
```

### 4. Iniciar servidor

```bash
npm start
```

O para desarrollo con auto-reload:

```bash
npm run dev
```

El servidor estará disponible en: **http://localhost:3000**

## 🧪 Prueba la API en 2 minutos

### Opción 1: Usar cURL

```bash
# 1. Registrar usuario
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Carlos",
    "correo": "carlos@test.com",
    "contrasena": "123456"
  }'

# Copia el token de la respuesta (sin comillas)
TOKEN="eyJhbGciOiJI..."

# 2. Obtener preguntas
curl http://localhost:3000/api/preguntas \
  -H "Authorization: Bearer $TOKEN"

# 3. Enviar test (37 respuestas)
curl -X POST http://localhost:3000/api/test/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "respuestas": [
      {"id_pregunta": 1, "valor": 5},
      {"id_pregunta": 2, "valor": 4},
      {"id_pregunta": 3, "valor": 3},
      {"id_pregunta": 4, "valor": 5},
      {"id_pregunta": 5, "valor": 5},
      {"id_pregunta": 6, "valor": 4},
      {"id_pregunta": 7, "valor": 5},
      {"id_pregunta": 8, "valor": 4},
      {"id_pregunta": 9, "valor": 5},
      {"id_pregunta": 10, "valor": 5},
      {"id_pregunta": 11, "valor": 2},
      {"id_pregunta": 12, "valor": 2},
      {"id_pregunta": 13, "valor": 3},
      {"id_pregunta": 14, "valor": 2},
      {"id_pregunta": 15, "valor": 2},
      {"id_pregunta": 16, "valor": 3},
      {"id_pregunta": 17, "valor": 2},
      {"id_pregunta": 18, "valor": 2},
      {"id_pregunta": 19, "valor": 3},
      {"id_pregunta": 20, "valor": 2},
      {"id_pregunta": 21, "valor": 3},
      {"id_pregunta": 22, "valor": 3},
      {"id_pregunta": 23, "valor": 3},
      {"id_pregunta": 24, "valor": 4},
      {"id_pregunta": 25, "valor": 3},
      {"id_pregunta": 26, "valor": 3},
      {"id_pregunta": 27, "valor": 3},
      {"id_pregunta": 28, "valor": 4},
      {"id_pregunta": 29, "valor": 3},
      {"id_pregunta": 30, "valor": 3},
      {"id_pregunta": 31, "valor": 2},
      {"id_pregunta": 32, "valor": 3},
      {"id_pregunta": 33, "valor": 2},
      {"id_pregunta": 34, "valor": 2},
      {"id_pregunta": 35, "valor": 3},
      {"id_pregunta": 36, "valor": 2},
      {"id_pregunta": 37, "valor": 2}
    ]
  }'
```

### Opción 2: Usar Postman

1. Descargar Postman: https://www.postman.com/downloads/
2. Importar colección: `postman-collection.json`
3. Configurar variable `base_url` = `http://localhost:3000`
4. Ejecutar requests en orden: Register → Login → Get Questions → Submit Test

### Opción 3: Usar Insomnia

1. Descargar Insomnia: https://insomnia.rest/download
2. Importar colección: `postman-collection.json`
3. Ejecutar requests

## 📍 Qué debería ver

### Después de registrarse (status 201):

```json
{
  "mensaje": "Usuario registrado exitosamente",
  "usuario": {
    "id": 1,
    "nombre": "Carlos",
    "correo": "carlos@test.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Después de obtener preguntas (status 200):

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

### Después de enviar test (status 200):

```json
{
  "mensaje": "Test enviado y procesado exitosamente",
  "resultado": {
    "id": 1,
    "totales": {
      "A": 45,
      "B": 23,
      "C": 32,
      "D": 16
    },
    "puntaje_total": 116,
    "perfil_final": "Clarificador",
    "fecha_test": "2026-02-25T14:30:00.000Z"
  }
}
```

## 🐛 Solución Rápida de Problemas

| Problema | Solución |
|----------|----------|
| `Port 3000 already in use` | Cambiar puerto en `.env`: `PORT=3001` |
| `Cannot find module 'sequelize'` | Ejecutar: `npm install` |
| `No preguntas disponibles` | Ejecutar: `npm run db:seed` |
| `SQLITE_CANTOPEN` | Crear carpeta si falta permiso de escritura |
| `Token inválido` | Usar el token que devuelve login en header: `Authorization: Bearer TOKEN` |

## 📚 Documentación Completa

- Guía completa: `README.md`
- Lógica de negocio: `LOGICA_NEGOCIO.md`

## 🎯 Próximos pasos

1. **Explorar endpoints**: Ver `README.md` para todos los endpoints
2. **Entender lógica**: Leer `LOGICA_NEGOCIO.md` para detalles del procesamiento
3. **Integración Frontend**: El Frontend puede consumir esta API
4. **Producción**: Cambiar configuración para usar PostgreSQL

## 💡 Tips

- **Base datos de desarrollo**: Archivo `database.sqlite` (se crea automáticamente)
- **Ver logs**: Están en la terminal mientras el servidor corre
- **Token expira**: Después de 7 días (configurable en `.env`)
- **Historial**: Cada usuario puede resolver el test múltiples veces

## 🚀 Pasó todo? ¡Felicitaciones!

Tu API está lista para ser consumida por el Frontend.

---

**¿Necesitas ayuda?** Revisa el archivo README.md

