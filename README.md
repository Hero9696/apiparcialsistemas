# 🏥 API REST CADEP - Sistema de Gestión de Pacientes y Donaciones

**API REST completa para la gestión de pacientes, donaciones y operaciones de la Fundación CADEP**

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-blue.svg)](https://expressjs.com/)
[![MariaDB](https://img.shields.io/badge/MariaDB-10.5+-orange.svg)](https://mariadb.org/)
[![Swagger](https://img.shields.io/badge/Swagger-Documentado-brightgreen.svg)](http://localhost:3000/docs)

## 🚀 Características Principales

- ✅ **API REST Completa** - 35+ endpoints documentados
- ✅ **Sistema de Pacientes** - Gestión completa con fotos y estadísticas
- ✅ **Sistema de Donaciones** - Procesamiento end-to-end con múltiples métodos de pago
- ✅ **Gestión de Imágenes** - Upload, visualización y eliminación de fotos
- ✅ **Documentación Swagger** - Interfaz interactiva para pruebas
- ✅ **Búsquedas Avanzadas** - Filtros múltiples y ordenamiento
- ✅ **Estadísticas en Tiempo Real** - Dashboards y métricas
- ✅ **Seguridad Robusta** - Rate limiting, CORS, validaciones
- ✅ **Base de Datos Relacional** - MariaDB con relaciones optimizadas

## 🏃‍♂️ Inicio Rápido

### **Opción 1: Configuración Automática (Recomendada)**
```bash
git clone [tu-repositorio]
cd API-REST-CADEP-WEB
npm install
node setup.js  # Configurador interactivo
npm start       # Iniciar servidor
```

### **Opción 2: Configuración Manual**
```bash
# 1. Clonar e instalar dependencias
git clone [tu-repositorio]
cd API-REST-CADEP-WEB
npm install

# 2. Configurar base de datos
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS db_cadepweb;"
mysql -u root -p db_cadepweb < DB-completa.sql

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de base de datos

# 4. Cargar datos de ejemplo (opcional)
mysql -u root -p db_cadepweb < example-data.sql

# 5. Iniciar servidor
npm start
```

### **🌐 URLs de Acceso**
Una vez iniciado el servidor:
- **API Principal**: http://localhost:3000
- **Documentación Swagger**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## 📚 Documentación Swagger

**¡Documentación interactiva completa!** Explora y prueba todos los endpoints desde tu navegador.

### **🔗 Acceso a la Documentación**
- **URL**: `http://localhost:3000/docs`
- **Características**:
  - 📖 Documentación completa de 35+ endpoints
  - 🧪 Pruebas en tiempo real desde el navegador
  - 📋 Ejemplos de requests y responses
  - 🔍 Esquemas de datos detallados
  - ⚠️ Códigos de error y respuestas

### **📋 Secciones Disponibles**
- **👶 Patients** - Gestión completa de pacientes y fotos
- **💰 Donations** - Sistema de donaciones y pagos
- **👥 Donors** - Gestión de donadores
- **🏢 Branches** - Sucursales y estadísticas
- **🏥 Areas** - Áreas médicas de atención
- **📍 Locations** - Departamentos y municipios
- **🔐 Auth** - Autenticación y autorización
- **📸 Images** - Gestión de imágenes de pacientes

## 🛠️ Scripts Disponibles

```bash
# Desarrollo y producción
npm start                    # Iniciar en modo producción
npm run dev                  # Iniciar en modo desarrollo (auto-reload)

# Configuración
npm run setup               # Configurador automático interactivo
npm run verify              # Verificar todo el sistema

# Pruebas
npm test                    # Probar todos los endpoints
npm run test:donations      # Probar solo endpoints de donaciones
npm run test:donations:full # Probar donación completa con procesamiento
npm run test:health         # Probar solo el health check
npm run test:patients       # Probar solo endpoints de pacientes

# Ejemplos y datos
npm run examples            # Ejecutar ejemplos de donaciones
npm run db:example          # Insertar datos de ejemplo en BD
```

## 📊 Endpoints Principales

### **Base URL**: `http://localhost:3000`

### 🏠 **Endpoints Generales**
- `GET /` - Información completa de la API
- `GET /health` - Estado de salud del servidor
- `GET /docs` - Documentación Swagger

### 👶 **Pacientes**
```bash
GET /api/patients                    # Lista de pacientes con paginación
GET /api/patients/stats              # Estadísticas generales
GET /api/patients/search             # Búsqueda avanzada con filtros
GET /api/patients/:id                # Detalles de un paciente
GET /api/patients/:id/similar        # Pacientes similares
GET /api/patients/branch/:id         # Pacientes por sucursal
PUT /api/patients/:id/photo          # Actualizar foto del paciente
```

**Filtros de búsqueda disponibles:**
- `gender`, `minAge`, `maxAge`, `branchId`, `departmentId`
- `municipalityId`, `name`, `schooling`, `religion`
- `orderBy`, `order`, `limit`, `offset`

### 💰 **Donaciones**
```bash
POST /api/donations                  # Procesar nueva donación
POST /api/donations/validate         # Validar datos antes del procesamiento
POST /api/donations/simulate         # Crear donación simulada
GET /api/donations                   # Lista con filtros avanzados
GET /api/donations/stats             # Estadísticas completas
GET /api/donations/recent            # Donaciones más recientes
GET /api/donations/:id               # Detalles de una donación
GET /api/donations/patient/:id       # Donaciones de un paciente
GET /api/donations/payment-methods   # Métodos de pago disponibles
```

**Filtros de donaciones:**
- `donorType`, `paymentMethod`, `currency`, `patientId`
- `minAmount`, `maxAmount`, `dateFrom`, `dateTo`
- `generalOnly`, `patientOnly`, `orderBy`, `order`

### 🏢 **Sucursales**
```bash
GET /api/branches                    # Lista de sucursales
GET /api/branches/:id                # Detalles de una sucursal
GET /api/branches/:id/stats          # Estadísticas por sucursal
```

### 📍 **Ubicaciones**
```bash
GET /api/locations/departments       # Lista de departamentos
GET /api/locations/municipalities    # Todos los municipios
GET /api/locations/departments/:id/municipalities  # Municipios por departamento
GET /api/locations/stats             # Estadísticas geográficas
```

### 🏥 **Áreas de Atención**
```bash
GET /api/areas                       # Lista de áreas
GET /api/areas/:id                   # Detalles de un área
GET /api/areas/:id/patients          # Pacientes por área
GET /api/areas/stats                 # Estadísticas por área
```

### 📸 **Gestión de Imágenes**
```bash
POST /api/patients/:id/photo         # Subir foto de paciente
GET /api/patients/:id/photo          # Obtener foto de paciente
DELETE /api/patients/:id/photo       # Eliminar foto de paciente
```

## 🧪 Ejemplos de Uso

### **Búsquedas Avanzadas de Pacientes**
```bash
# Buscar niñas de 6-8 años
curl "http://localhost:3000/api/patients/search?gender=Female&minAge=6&maxAge=8"

# Buscar por nombre y ordenar por edad
curl "http://localhost:3000/api/patients/search?name=María&orderBy=age&order=asc"

# Pacientes de una sucursal específica
curl "http://localhost:3000/api/patients/branch/1"
```

### **Procesamiento de Donaciones**
```bash
# Validar datos de donación
curl -X POST http://localhost:3000/api/donations/validate \
  -H "Content-Type: application/json" \
  -d '{
    "donorData": {
      "email": "donador@example.com",
      "firstName": "Juan",
      "lastName": "Pérez",
      "country": "Guatemala"
    },
    "amount": 100,
    "currency": "USD",
    "paymentMethod": "Credit Card"
  }'

# Procesar donación completa
curl -X POST http://localhost:3000/api/donations \
  -H "Content-Type: application/json" \
  -d '{
    "donorData": {
      "email": "donador@example.com",
      "firstName": "María",
      "lastName": "García",
      "country": "Guatemala",
      "phone": "2234-5678"
    },
    "amount": 150,
    "currency": "USD",
    "paymentMethod": "Credit Card",
    "patientId": 1,
    "paymentData": {
      "cardNumber": "4111111111111111",
      "expiryDate": "12/25",
      "cvv": "123"
    }
  }'
```

### **Filtros de Donaciones**
```bash
# Donaciones por método de pago
curl "http://localhost:3000/api/donations?paymentMethod=Credit Card"

# Donaciones en rango de fechas
curl "http://localhost:3000/api/donations?dateFrom=2024-01-01&dateTo=2024-12-31"

# Solo donaciones generales (no a pacientes específicos)
curl "http://localhost:3000/api/donations?generalOnly=true"
```

## 📁 Estructura del Proyecto

```
API-REST-CADEP-WEB/
├── src/
│   ├── app.js                       # Aplicación principal
│   ├── config/
│   │   ├── database.js              # Configuración MariaDB
│   │   ├── config.js                # Configuración general
│   │   └── swagger.js               # Configuración Swagger
│   ├── controllers/
│   │   ├── patientController.js     # Lógica de pacientes
│   │   ├── donationController.js    # Lógica de donaciones
│   │   ├── branchController.js      # Lógica de sucursales
│   │   ├── areaController.js        # Lógica de áreas
│   │   ├── locationController.js    # Lógica de ubicaciones
│   │   └── patientImageController.js # Lógica de imágenes
│   ├── models/
│   │   ├── Patient.js               # Modelo de pacientes
│   │   ├── Donation.js              # Modelo de donaciones
│   │   ├── Donor.js                 # Modelo de donadores
│   │   ├── Branch.js                # Modelo de sucursales
│   │   ├── Area.js                  # Modelo de áreas
│   │   └── Location.js              # Modelo de ubicaciones
│   ├── routes/
│   │   ├── patients.js              # Rutas de pacientes
│   │   ├── donations.js             # Rutas de donaciones
│   │   ├── branches.js              # Rutas de sucursales
│   │   ├── areas.js                 # Rutas de áreas
│   │   ├── locations.js             # Rutas de ubicaciones
│   │   └── patientPhotos.js         # Rutas de fotos
│   ├── middleware/
│   │   ├── validation.js            # Validaciones
│   │   ├── errorHandler.js          # Manejo de errores
│   │   ├── auth.js                  # Autenticación
│   │   └── photoHandler.js          # Manejo de fotos
│   └── utils/
│       ├── helpers.js               # Utilidades generales
│       ├── paymentProcessor.js      # Procesamiento de pagos
│       └── notificationService.js   # Sistema de notificaciones
├── public/uploads/patients/         # Almacenamiento de fotos
├── .env                             # Variables de entorno
├── .env.example                     # Ejemplo de configuración
├── package.json                     # Dependencias y scripts
├── DB-completa.sql                  # Estructura de base de datos
├── example-data.sql                 # Datos de ejemplo
├── setup.js                         # Configurador automático
├── test-api.js                      # Suite de pruebas
├── verify-system.js                 # Verificador del sistema
└── README.md                        # Esta documentación
```

## 🔧 Tecnologías Utilizadas

### **Backend**
- **Node.js** (18+) - Runtime de JavaScript
- **Express.js** (4.18+) - Framework web
- **MariaDB/MySQL** - Base de datos relacional

### **Dependencias Principales**
- **mysql2** - Driver de base de datos optimizado
- **swagger-jsdoc** & **swagger-ui-express** - Documentación API
- **multer** - Manejo de archivos y fotos
- **cors** - Manejo de CORS
- **helmet** - Seguridad HTTP
- **express-rate-limit** - Limitación de requests
- **bcryptjs** - Encriptación de contraseñas
- **jsonwebtoken** - Autenticación JWT
- **dotenv** - Variables de entorno

### **Herramientas de Desarrollo**
- **nodemon** - Auto-reload en desarrollo
- **axios** - Cliente HTTP para pruebas

## ⚙️ Configuración

### **Variables de Entorno (.env)**
```env
# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=db_cadepweb
DB_PORT=3306

# Servidor
PORT=3000
NODE_ENV=development

# JWT (opcional)
JWT_SECRET=tu_jwt_secret

# Configuración de archivos
UPLOAD_PATH=./public/uploads
MAX_FILE_SIZE=5242880
```

### **Configuración de Base de Datos**
```sql
-- Crear base de datos
CREATE DATABASE IF NOT EXISTS db_cadepweb;

-- Importar estructura
mysql -u root -p db_cadepweb < DB-completa.sql

-- Cargar datos de ejemplo (opcional)
mysql -u root -p db_cadepweb < example-data.sql
```

## 🧪 Pruebas y Verificación

### **Verificación Rápida**
```bash
# 1. Verificar que el servidor esté corriendo
curl http://localhost:3000/health

# 2. Probar endpoints principales
npm test

# 3. Verificar Swagger
curl http://localhost:3000/docs
```

### **Pruebas Específicas**
```bash
# Probar solo pacientes
npm run test:patients

# Probar solo donaciones
npm run test:donations

# Probar donación completa
npm run test:donations:full

# Verificar todo el sistema
npm run verify
```

## ⚠️ Solución de Problemas

### **Problemas Comunes**

#### **1. Error de conexión a base de datos**
```bash
# Verificar que MariaDB esté ejecutándose
mysql -u root -p -e "SELECT 1;"

# Verificar credenciales en .env
cat .env | grep DB_

# Recrear base de datos
mysql -u root -p -e "DROP DATABASE IF EXISTS db_cadepweb; CREATE DATABASE db_cadepweb;"
mysql -u root -p db_cadepweb < DB-completa.sql
```

#### **2. Puerto 3000 ocupado**
```bash
# En Windows
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F

# Cambiar puerto en .env
echo "PORT=3001" >> .env
```

#### **3. Módulos no encontrados**
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

#### **4. Problemas con fotos**
```bash
# Verificar directorio de uploads
mkdir -p public/uploads/patients

# Verificar permisos (Linux/Mac)
chmod 755 public/uploads/patients
```

### **Logs y Debugging**
```bash
# Ver logs en tiempo real
npm run dev

# Verificar estado del sistema
npm run verify

# Probar conexión específica
node -e "require('./src/config/database').pool.execute('SELECT 1', (err, results) => console.log(err || 'DB OK'))"
```

## 📈 Características Avanzadas

### **Sistema de Relaciones**
- **Pacientes ↔ Áreas** - Relación many-to-many a través de `patientareas`
- **Pacientes → Sucursales** - Cada paciente pertenece a una sucursal
- **Sucursales → Ubicaciones** - Departamentos y municipios
- **Donaciones → Pacientes** - Donaciones específicas o generales

### **Búsquedas y Filtros**
- **Filtros múltiples** - Combinar edad, género, ubicación, etc.
- **Ordenamiento** - Por cualquier campo disponible
- **Paginación** - Control de `limit` y `offset`
- **Búsqueda de texto** - En nombres y descripciones

### **Estadísticas en Tiempo Real**
- **Por paciente** - Total de donaciones recibidas
- **Por sucursal** - Cantidad de pacientes y estadísticas
- **Por área** - Distribución de pacientes
- **Por ubicación** - Estadísticas geográficas
- **De donaciones** - Totales, promedios, métodos de pago

### **Gestión de Imágenes**
- **Upload seguro** - Validación de tipos y tamaños
- **Almacenamiento local** - En directorio `public/uploads`
- **Múltiples formatos** - JPG, PNG, GIF
- **Redimensionamiento** - Automático para optimización

## 🚀 Próximos Pasos

### **Funcionalidades Planificadas**
- [ ] **Sistema de Autenticación** - Login y roles de usuario
- [ ] **Dashboard Administrativo** - Panel de control web
- [ ] **Sistema de Apadrinamientos** - Gestión completa de sponsors
- [ ] **Notificaciones Email** - Confirmaciones automáticas
- [ ] **Reportes PDF** - Generación de reportes
- [ ] **API de Pagos Real** - Integración con pasarelas de pago

### **Optimizaciones Técnicas**
- [ ] **Cache Redis** - Para consultas frecuentes
- [ ] **Compresión de Imágenes** - Optimización automática
- [ ] **Logs Estructurados** - Sistema de logging avanzado
- [ ] **Tests Unitarios** - Cobertura completa de pruebas
- [ ] **Docker** - Containerización para deploy
- [ ] **CI/CD** - Pipeline de integración continua

## 📞 Soporte y Contacto

### **Recursos de Ayuda**
- **Documentación Swagger**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health
- **Repositorio**: [URL del repositorio]

### **Comandos de Emergencia**
```bash
# Reiniciar todo desde cero
npm run setup

# Verificar sistema completo
npm run verify

# Recargar datos de ejemplo
npm run db:example
```

---

**Desarrollado para la Fundación CADEP** 🏥
*Sistema de gestión de pacientes y donaciones*

[![API Status](https://img.shields.io/badge/API-Funcionando-brightgreen.svg)](http://localhost:3000/health)
[![Documentación](https://img.shields.io/badge/Docs-Swagger-blue.svg)](http://localhost:3000/docs)