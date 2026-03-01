# Lógica de Negocio - Procesamiento del Test

## Flujo General del Test

```
Usuario Registrado
        ↓
  Obtiene Token JWT
        ↓
  Solicita 37 Preguntas
        ↓
  Responde Preguntas (valores 1-5)
        ↓
  Envía array de 37 respuestas
        ↓
  Sistema Procesa Respuestas
        ↓
  Calcula Totales por Categoría
        ↓
  Determina Perfil Final
        ↓
  Guarda Resultado en BD
        ↓
  Retorna Perfil y Scores
```

## Procesamiento del Endpoint POST /api/test/submit

### 1. Validación Inicial

```javascript
// Se valida:
✓ Autenticación (token JWT válido)
✓ Array de respuestas presente
✓ Exactamente 37 respuestas
✓ Cada respuesta contiene: id_pregunta y valor
✓ Cada valor está entre 1 y 5
```

### 2. Mapeo de Preguntas a Categorías

Cada pregunta está asociada a una categoría:

```javascript
Preguntas 1-10   → Categoría A (Clarificador)
Preguntas 11-20  → Categoría B (Ideador)
Preguntas 21-30  → Categoría C (Desarrollador)
Preguntas 31-37  → Categoría D (Implementador)

Ejemplo:
id_pregunta: 5, categoria: 'A'
id_pregunta: 15, categoria: 'B'
id_pregunta: 25, categoria: 'C'
id_pregunta: 35, categoria: 'D'
```

### 3. Cálculo de Totales

Para cada categoría, se suma el valor de todas sus respuestas:

```javascript
total_A = suma(valores de preguntas con categoria='A')
total_B = suma(valores de preguntas con categoria='B')
total_C = suma(valores de preguntas con categoria='C')
total_D = suma(valores de preguntas con categoria='D')

Ejemplo de cálculo:
Respuestas para preguntas A: [5, 4, 3, 5, 5, 4, 5, 4, 5, 5]
total_A = 5+4+3+5+5+4+5+4+5+5 = 45

Respuestas para preguntas B: [2, 2, 3, 2, 2, 3, 2, 2, 3, 2]
total_B = 2+2+3+2+2+3+2+2+3+2 = 23

Respuestas para preguntas C: [3, 3, 3, 4, 3, 3, 3, 4, 3, 3]
total_C = 3+3+3+4+3+3+3+4+3+3 = 32

Respuestas para preguntas D: [2, 3, 2, 2, 3, 2, 2]
total_D = 2+3+2+2+3+2+2 = 16

puntaje_total = 45 + 23 + 32 + 16 = 116
```

### 4. Determinación del Perfil Final

El perfil final es aquel con el **puntaje más alto**:

```javascript
Perfiles = {
  'A': { nombre: 'Clarificador', total: 45 },
  'B': { nombre: 'Ideador', total: 23 },
  'C': { nombre: 'Desarrollador', total: 32 },
  'D': { nombre: 'Implementador', total: 16 }
}

perfil_final = 'Clarificador' (máximo = 45)

Algoritmo:
FOR cada categoría:
  IF total_categoria > máximo_actual:
    máximo_actual = total_categoria
    perfil_final = nombre_perfil
```

### 5. Almacenamiento en Base de Datos

Transacción Atómica:

```javascript
// 1. Insertar todas las respuestas individuales
respuestas.forEach(resp => {
  INSERT INTO respuestas (id_usuario, id_pregunta, valor)
  VALUES (usuario_id, resp.id_pregunta, resp.valor)
})

// 2. Insertar resultado consolidado
INSERT INTO resultados (
  id_usuario,
  total_a, total_b, total_c, total_d,
  puntaje_total,
  perfil_final,
  fecha_test
) VALUES (
  usuario_id,
  total_a, total_b, total_c, total_d,
  puntaje_total,
  perfil_final,
  NOW()
)
```

### 6. Respuesta al Cliente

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

## Rango de Puntuaciones

### Puntuación Máxima por Categoría

Máximo = 10 preguntas × 5 puntos = 50 puntos
(Excepto Categoría D que tiene 7 preguntas = 35 puntos)

```
Total A (Clarificador):     10-50 puntos
Total B (Ideador):          10-50 puntos
Total C (Desarrollador):    10-50 puntos
Total D (Implementador):    7-35 puntos
```

### Puntuación Total

```
Mínimo: 10+10+10+7 = 37 puntos
Máximo: 50+50+50+35 = 185 puntos

Interpretación:
37-92   = Bajo (desarrollo de habilidades recomendado)
93-138  = Moderado (habilidades balanceadas)
139-185 = Alto (fortalezas significativas)
```

## Seguridad y Validaciones

### Validaciones Implementadas

```javascript
✓ Token JWT válido y no expirado
✓ Array exactamente de 37 elementos
✓ Cada elemento contiene id_pregunta y valor
✓ Valores numéricos entre 1 y 5
✓ Todas las preguntas existen en BD
✓ Usuario solo puede acceder a sus propios resultados
✓ Las operaciones usan transacciones (ACID)
```

### Control de Acceso

```javascript
// Usuario solo puede ver:
- Sus propias respuestas
- Sus propios resultados

// El siguiente acceso es rechazado:
GET /api/test/resultados/2  // Si el usuario es ID 1
→ 403 Forbidden
```

## Ejemplo Completo de Procesamiento

### Request

```bash
POST /api/test/submit
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "respuestas": [
    {
      "id_pregunta": 1,
      "valor": 5
    },
    {
      "id_pregunta": 2,
      "valor": 4
    },
    ...
    {
      "id_pregunta": 37,
      "valor": 2
    }
  ]
}
```

### Procesamiento Interno

```
1. Validar token → Usuario ID: 1
2. Validar 37 respuestas ✓
3. Obtener categorías de preguntas
4. Mapear respuestas a categorías
5. Sumar valores por categoría
   - Total A: 42
   - Total B: 38
   - Total C: 35
   - Total D: 40
6. Calcular puntaje total: 155
7. Encontrar máximo: 42 (Categoría A)
8. Perfil final: "Clarificador"
9. Iniciar transacción BD
10. Guardar 37 respuestas
11. Guardar resultado consolidado
12. Confirmar transacción
13. Retornar resultado
```

### Response

```json
HTTP/1.1 200 OK
Content-Type: application/json

{
  "mensaje": "Test enviado y procesado exitosamente",
  "resultado": {
    "id": 5,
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

### Datos Guardados en BD

**Tabla respuestas:**
```
id | id_usuario | id_pregunta | valor | fecha_creacion
1  | 1          | 1           | 5     | 2026-02-25 14:30:00
2  | 1          | 2           | 4     | 2026-02-25 14:30:00
...
37 | 1          | 37          | 2     | 2026-02-25 14:30:00
```

**Tabla resultados:**
```
id | id_usuario | total_a | total_b | total_c | total_d | puntaje_total | perfil_final   | fecha_test
5  | 1          | 42      | 38      | 35      | 40      | 155           | Clarificador   | 2026-02-25 14:30:00
```

## Casos de Uso Avanzados

### Seguimiento de Progreso

El usuario puede realizar múltiples tests y ver su evolución:

```javascript
// Usuario 1 realiza test #1
Perfil: Clarificador, Puntaje: 155

// Después de entrenamiento...
// Usuario 1 realiza test #2
Perfil: Desarrollador, Puntaje: 162

// Se puede comparar progreso en historial
GET /api/test/resultados/1
→ Array con todos los tests del usuario
```

### Identificar Fortalezas y Debilidades

```javascript
// De un resultado se puede analizar:
total_A = 45  ← Fortaleza (Clarificador)
total_B = 23  ← Debilidad (Ideador)
total_C = 32  ← Promedio (Desarrollador)
total_D = 16  ← Debilidad (Implementador)

Recomendación: Desarrollar habilidades de Ideador e Implementador
```

---

**Documentación versión 1.0** | Febrero 2026
