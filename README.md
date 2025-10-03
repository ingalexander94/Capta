# Capta API

Una API serverless construida con AWS CDK que calcula fechas de trabajo considerando días laborales, horarios de trabajo y días festivos.

## 📋 Descripción

Capta es una API REST que permite calcular fechas futuras de trabajo basándose en:
- Días laborales (lunes a viernes)
- Horarios de trabajo (8:00 AM - 5:00 PM)
- Hora de almuerzo (12:00 PM - 1:00 PM)
- Días festivos obtenidos de una API externa

## 🏗️ Arquitectura

El proyecto está construido con:
- **AWS CDK** para la infraestructura como código
- **AWS Lambda** para el procesamiento serverless
- **API Gateway** para el endpoint REST
- **TypeScript** para el desarrollo

### Estructura del Proyecto

```
capta/
├── bin/                    # Punto de entrada de CDK
├── lib/                    # Definiciones de infraestructura
│   ├── capta-stack.ts     # Stack principal
│   ├── gateway/           # Configuración de API Gateway
│   └── lambdas/           # Definiciones de Lambda
├── src/                   # Código fuente de la aplicación
│   ├── config/            # Constantes y configuración
│   ├── interfaces/        # Definiciones de tipos
│   ├── lambda/            # Handler de Lambda
│   ├── services/          # Lógica de negocio
│   ├── utils/             # Utilidades
│   └── validators/        # Validadores de entrada
└── test/                  # Pruebas unitarias
```

## 🚀 Instalación y Despliegue

### Prerrequisitos

- Node.js (versión 18 o superior)
- AWS CLI configurado
- AWS CDK instalado globalmente

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd capta

# Instalar dependencias
npm install

# Compilar el proyecto
npm run build
```

### Despliegue

```bash
# Desplegar la infraestructura
cdk deploy

# Verificar el despliegue
cdk ls
```

## 📖 Uso de la API

### Endpoint

```
GET https://{api-gateway-url}/prod
```

### Parámetros de Consulta

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `days` | number | Sí* | Número de días laborales a agregar |
| `hours` | number | Sí* | Número de horas laborales a agregar |
| `date` | string | No | Fecha base en formato ISO 8601 UTC (por defecto: fecha actual) |

*Al menos uno de `days` o `hours` debe ser proporcionado.

### Ejemplos de Uso

#### Calcular fecha agregando 5 días laborales
```bash
curl "https://{api-gateway-url}/prod?days=5"
```

#### Calcular fecha agregando 2 días y 3 horas
```bash
curl "https://{api-gateway-url}/prod?days=2&hours=3"
```

#### Calcular desde una fecha específica
```bash
curl "https://{api-gateway-url}/prod?days=3&date=2025-01-15T09:00:00Z"
```

### Respuesta

```json
{
  "date": "2024-01-20T14:30:00.000Z"
}
```

### Códigos de Error

| Código | Descripción |
|--------|-------------|
| 400 | Parámetros inválidos o faltantes |
| 500 | Error interno del servidor |

## ⚙️ Configuración

### Horarios de Trabajo

La configuración por defecto está definida en `src/config/constants.ts`:

```typescript
{
  workingDays: [1, 2, 3, 4, 5],  // Lunes a Viernes
  workStartHour: 8,               // 8:00 AM
  workEndHour: 17,                // 5:00 PM
  lunchStartHour: 12,             // 12:00 PM
  lunchEndHour: 13                // 1:00 PM
}
```

### Variables de Entorno

- `HOLIDAYS_URL`: URL de la API externa para obtener días festivos

## 📝 Scripts Disponibles

```bash
npm run build    # Compilar TypeScript
npm run watch    # Compilar en modo watch
npm run cdk      # Comandos de CDK
```

## 🔧 Desarrollo

### Estructura de Servicios

- **DateNormalizerService**: Lógica principal para calcular fechas de trabajo
- **ExternalApiService**: Servicio para obtener días festivos
- **DateRequestValidator**: Validación de parámetros de entrada

### Flujo de Procesamiento

1. Validación de parámetros de entrada
2. Obtención de días festivos desde API externa
3. Normalización de la fecha base a horario de trabajo válido
4. Cálculo de la nueva fecha considerando días/horas laborales
5. Ajuste a zona horaria UTC+5 (Colombia)

## 📄 Licencia

Este proyecto es privado y pertenece a Alexander Peñaloza.

## 👨‍💻 Autor

**Alexander Peñaloza**
- Desarrollador del proyecto Capta API

---

Para más información sobre el uso de AWS CDK, consulta la [documentación oficial](https://docs.aws.amazon.com/cdk/).