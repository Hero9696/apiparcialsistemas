// src/config/swagger.js
const swaggerJSDoc = require('swagger-jsdoc');
const paths = require('./swaggerPaths');
const extendedPaths = require('./swaggerPathsExtended');

// Combinar todos los paths
const allPaths = { ...paths, ...extendedPaths };

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CADEP API REST',
      version: '1.0.0',
      description: 'API REST para el sistema de gestión de pacientes y donaciones de CADEP',
      contact: {
        name: 'Equipo de Desarrollo CADEP',
        email: 'desarrollo@cadep.org'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo'
      },
      {
        url: 'https://api.cadep.org',
        description: 'Servidor de producción'
      }
    ],
    tags: [
      {
        name: 'Pacientes',
        description: 'Gestión de pacientes'
      },
      {
        name: 'Fotos de Pacientes',
        description: 'Gestión de fotos de pacientes'
      },
      {
        name: 'Donaciones',
        description: 'Gestión de donaciones'
      },
      {
        name: 'Donadores',
        description: 'Gestión de donadores'
      },
      {
        name: 'Sucursales',
        description: 'Gestión de sucursales'
      },
      {
        name: 'Áreas Médicas',
        description: 'Gestión de áreas médicas'
      },
      {
        name: 'Ubicaciones',
        description: 'Gestión de ubicaciones geográficas'
      },
      {
        name: 'Autenticación',
        description: 'Autenticación y autorización'
      },
      {
        name: 'Imágenes de Pacientes',
        description: 'Gestión de imágenes adicionales de pacientes'
      }
    ],
    paths: allPaths,

  components: {
    schemas: {
      Patient: {
        type: 'object',
        properties: {
          id_patient: { type: 'integer', example: 1 },
          name_patient: { type: 'string', example: 'Juan Carlos' },
          lastname_patient: { type: 'string', example: 'García López' },
          age_patient: { type: 'integer', example: 8 },
          gender_patient: { type: 'string', enum: ['M', 'F'], example: 'M' },
          photo_url_patient: { type: 'string', nullable: true, example: '/uploads/patients/patient_1_123456.jpg' },
          available_patient: { type: 'boolean', example: true },
          id_branch: { type: 'integer', example: 1 },
          id_area: { type: 'integer', example: 2 },
          branch_name: { type: 'string', example: 'Sucursal Central' },
          area_name: { type: 'string', example: 'Cardiología' },
          department_name: { type: 'string', example: 'Guatemala' },
          municipality_name: { type: 'string', example: 'Guatemala' }
        }
      },
      Donation: {
        type: 'object',
        properties: {
          id_donation: { type: 'integer', example: 1 },
          amount_donation: { type: 'number', format: 'decimal', example: 150.00 },
          currency_donation: { type: 'string', example: 'GTQ' },
          date_donation: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z' },
          type_donation: { type: 'string', enum: ['general', 'patient'], example: 'patient' },
          status_donation: { type: 'string', enum: ['pending', 'completed', 'failed'], example: 'completed' },
          notes_donation: { type: 'string', nullable: true, example: 'Donación para tratamiento médico' },
          id_patient: { type: 'integer', nullable: true, example: 1 },
          id_donor: { type: 'integer', example: 1 },
          donor_name: { type: 'string', example: 'María González' },
          patient_name: { type: 'string', nullable: true, example: 'Juan Carlos García' }
        }
      },
      Donor: {
        type: 'object',
        properties: {
          id_donor: { type: 'integer', example: 1 },
          name_donor: { type: 'string', example: 'María' },
          lastname_donor: { type: 'string', nullable: true, example: 'González' },
          email_donor: { type: 'string', format: 'email', example: 'maria@example.com' },
          phone_donor: { type: 'string', nullable: true, example: '+502 1234-5678' },
          country_donor: { type: 'string', example: 'Guatemala' },
          message_donor: { type: 'string', nullable: true, example: 'Quiero ayudar a los niños' },
          date_donor: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00Z' },
          total_donations: { type: 'number', format: 'decimal', example: 500.00 },
          donation_count: { type: 'integer', example: 3 }
        }
      },
      Branch: {
        type: 'object',
        properties: {
          id_branch: { type: 'integer', example: 1 },
          name_branch: { type: 'string', example: 'Sucursal Central' },
          address_branch: { type: 'string', example: 'Zona 1, Ciudad de Guatemala' },
          phone_branch: { type: 'string', nullable: true, example: '+502 2234-5678' },
          email_branch: { type: 'string', nullable: true, example: 'central@cadep.org' },
          active_branch: { type: 'boolean', example: true },
          id_department: { type: 'integer', example: 1 },
          id_municipality: { type: 'integer', example: 1 },
          department_name: { type: 'string', example: 'Guatemala' },
          municipality_name: { type: 'string', example: 'Guatemala' },
          patient_count: { type: 'integer', example: 25 }
        }
      },
      Area: {
        type: 'object',
        properties: {
          id_area: { type: 'integer', example: 1 },
          name_area: { type: 'string', example: 'Cardiología' },
          description_area: { type: 'string', nullable: true, example: 'Especialidad en enfermedades del corazón' },
          active_area: { type: 'boolean', example: true },
          patient_count: { type: 'integer', example: 15 }
        }
      },
      Location: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Guatemala' },
          type: { type: 'string', enum: ['department', 'municipality'], example: 'department' },
          parent_id: { type: 'integer', nullable: true, example: null },
          patient_count: { type: 'integer', example: 50 },
          branch_count: { type: 'integer', example: 3 }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string', example: 'Validation Error' },
          message: { type: 'string', example: 'Los datos proporcionados no son válidos' },
          details: { type: 'object', nullable: true }
        }
      },
      Success: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Operación exitosa' },
          data: { type: 'object' }
        }
      }
    },
    parameters: {
      PatientId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID del paciente',
        schema: { type: 'integer', minimum: 1 }
      },
      DonationId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID de la donación',
        schema: { type: 'integer', minimum: 1 }
      },
      DonorId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID del donador',
        schema: { type: 'integer', minimum: 1 }
      },
      BranchId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID de la sucursal',
        schema: { type: 'integer', minimum: 1 }
      },
      AreaId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID del área',
        schema: { type: 'integer', minimum: 1 }
      },
      Limit: {
        name: 'limit',
        in: 'query',
        description: 'Número máximo de resultados',
        schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 }
      },
      Offset: {
        name: 'offset',
        in: 'query',
        description: 'Número de resultados a omitir',
        schema: { type: 'integer', minimum: 0, default: 0 }
      },
      Search: {
        name: 'q',
        in: 'query',
        description: 'Término de búsqueda',
        schema: { type: 'string', minLength: 1 }
      },
      DateFrom: {
        name: 'dateFrom',
        in: 'query',
        description: 'Fecha de inicio (YYYY-MM-DD)',
        schema: { type: 'string', format: 'date' }
      },
      DateTo: {
        name: 'dateTo',
        in: 'query',
        description: 'Fecha de fin (YYYY-MM-DD)',
        schema: { type: 'string', format: 'date' }
      }
    }
  },
  },
  apis: ['./src/routes/*.js']
};

const specs = swaggerJSDoc(options);
module.exports = specs;