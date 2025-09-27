// src/config/swaggerPaths.js
const paths = {
  // ==================== PACIENTES ====================
  '/api/patients': {
    get: {
      tags: ['Pacientes'],
      summary: 'Obtener todos los pacientes',
      description: 'Obtiene una lista de pacientes con filtros opcionales y paginación',
      parameters: [
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' },
        {
          name: 'available',
          in: 'query',
          description: 'Filtrar por disponibilidad',
          schema: { type: 'boolean' }
        },
        {
          name: 'branch',
          in: 'query',
          description: 'Filtrar por sucursal',
          schema: { type: 'integer' }
        },
        {
          name: 'area',
          in: 'query',
          description: 'Filtrar por área médica',
          schema: { type: 'integer' }
        },
        {
          name: 'gender',
          in: 'query',
          description: 'Filtrar por género',
          schema: { type: 'string', enum: ['M', 'F'] }
        },
        {
          name: 'minAge',
          in: 'query',
          description: 'Edad mínima',
          schema: { type: 'integer', minimum: 0 }
        },
        {
          name: 'maxAge',
          in: 'query',
          description: 'Edad máxima',
          schema: { type: 'integer', minimum: 0 }
        },
        {
          name: 'department',
          in: 'query',
          description: 'Filtrar por departamento',
          schema: { type: 'integer' }
        },
        {
          name: 'municipality',
          in: 'query',
          description: 'Filtrar por municipio',
          schema: { type: 'integer' }
        },
        {
          name: 'search',
          in: 'query',
          description: 'Búsqueda por nombre',
          schema: { type: 'string' }
        }
      ],
      responses: {
        200: {
          description: 'Lista de pacientes obtenida exitosamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Patient' }
                  },
                  pagination: {
                    type: 'object',
                    properties: {
                      total: { type: 'integer' },
                      limit: { type: 'integer' },
                      offset: { type: 'integer' },
                      hasMore: { type: 'boolean' }
                    }
                  }
                }
              }
            }
          }
        },
        500: { $ref: '#/components/responses/InternalError' }
      }
    }
  },
  '/api/patients/stats': {
    get: {
      tags: ['Pacientes'],
      summary: 'Estadísticas de pacientes',
      description: 'Obtiene estadísticas generales de todos los pacientes',
      responses: {
        200: {
          description: 'Estadísticas obtenidas exitosamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      total: { type: 'integer', example: 150 },
                      available: { type: 'integer', example: 120 },
                      byGender: {
                        type: 'object',
                        properties: {
                          M: { type: 'integer', example: 80 },
                          F: { type: 'integer', example: 70 }
                        }
                      },
                      byAge: {
                        type: 'object',
                        properties: {
                          '0-5': { type: 'integer', example: 30 },
                          '6-12': { type: 'integer', example: 50 },
                          '13-18': { type: 'integer', example: 70 }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/patients/search': {
    get: {
      tags: ['Pacientes'],
      summary: 'Buscar pacientes',
      description: 'Búsqueda avanzada de pacientes con múltiples filtros',
      parameters: [
        { $ref: '#/components/parameters/Search' },
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' },
        {
          name: 'branch',
          in: 'query',
          schema: { type: 'integer' }
        },
        {
          name: 'area',
          in: 'query',
          schema: { type: 'integer' }
        },
        {
          name: 'gender',
          in: 'query',
          schema: { type: 'string', enum: ['M', 'F'] }
        },
        {
          name: 'available',
          in: 'query',
          schema: { type: 'boolean' }
        }
      ],
      responses: {
        200: {
          description: 'Resultados de búsqueda',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Patient' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/patients/{id}': {
    get: {
      tags: ['Pacientes'],
      summary: 'Obtener paciente por ID',
      description: 'Obtiene la información completa de un paciente específico',
      parameters: [{ $ref: '#/components/parameters/PatientId' }],
      responses: {
        200: {
          description: 'Paciente encontrado',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: { $ref: '#/components/schemas/Patient' }
                }
              }
            }
          }
        },
        404: {
          description: 'Paciente no encontrado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/patients/{id}/similar': {
    get: {
      tags: ['Pacientes'],
      summary: 'Pacientes similares',
      description: 'Obtiene pacientes similares basado en edad, área y ubicación',
      parameters: [
        { $ref: '#/components/parameters/PatientId' },
        { $ref: '#/components/parameters/Limit' }
      ],
      responses: {
        200: {
          description: 'Pacientes similares encontrados',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Patient' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },

  // ==================== FOTOS DE PACIENTES ====================
  '/api/patients/{id}/photo': {
    post: {
      tags: ['Fotos de Pacientes'],
      summary: 'Subir foto del paciente',
      description: 'Sube una nueva foto para el paciente especificado',
      parameters: [{ $ref: '#/components/parameters/PatientId' }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                photo: {
                  type: 'string',
                  format: 'binary',
                  description: 'Archivo de imagen (JPG, PNG, WEBP)'
                }
              },
              required: ['photo']
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Foto subida exitosamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Foto actualizada exitosamente' },
                  data: {
                    type: 'object',
                    properties: {
                      patientId: { type: 'integer' },
                      photoUrl: { type: 'string' },
                      fileName: { type: 'string' },
                      fileSize: { type: 'string' },
                      uploadDate: { type: 'string', format: 'date-time' }
                    }
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Archivo inválido',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        },
        404: {
          description: 'Paciente no encontrado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    },
    get: {
      tags: ['Fotos de Pacientes'],
      summary: 'Obtener información de la foto',
      description: 'Obtiene la información de la foto del paciente',
      parameters: [{ $ref: '#/components/parameters/PatientId' }],
      responses: {
        200: {
          description: 'Información de la foto',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      patientId: { type: 'integer' },
                      photoUrl: { type: 'string' },
                      fullUrl: { type: 'string' }
                    }
                  }
                }
              }
            }
          }
        },
        404: {
          description: 'Paciente o foto no encontrada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    },
    delete: {
      tags: ['Fotos de Pacientes'],
      summary: 'Eliminar foto del paciente',
      description: 'Elimina la foto del paciente del sistema',
      parameters: [{ $ref: '#/components/parameters/PatientId' }],
      responses: {
        200: {
          description: 'Foto eliminada exitosamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Foto eliminada exitosamente' },
                  data: {
                    type: 'object',
                    properties: {
                      patientId: { type: 'integer' }
                    }
                  }
                }
              }
            }
          }
        },
        404: {
          description: 'Paciente o foto no encontrada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/patients/photos/test': {
    get: {
      tags: ['Fotos de Pacientes'],
      summary: 'Test de rutas de fotos',
      description: 'Endpoint de prueba para verificar que las rutas de fotos funcionan',
      responses: {
        200: {
          description: 'Rutas funcionando correctamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string' },
                  endpoints: { type: 'object' },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  },

  // ==================== DONACIONES ====================
  '/api/donations': {
    get: {
      tags: ['Donaciones'],
      summary: 'Obtener todas las donaciones',
      description: 'Lista todas las donaciones con filtros opcionales',
      parameters: [
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' },
        {
          name: 'type',
          in: 'query',
          description: 'Tipo de donación',
          schema: { type: 'string', enum: ['general', 'patient'] }
        },
        { $ref: '#/components/parameters/DateFrom' },
        { $ref: '#/components/parameters/DateTo' },
        {
          name: 'minAmount',
          in: 'query',
          description: 'Monto mínimo',
          schema: { type: 'number', minimum: 0 }
        },
        {
          name: 'maxAmount',
          in: 'query',
          description: 'Monto máximo',
          schema: { type: 'number', minimum: 0 }
        },
        {
          name: 'currency',
          in: 'query',
          description: 'Moneda',
          schema: { type: 'string', example: 'GTQ' }
        },
        {
          name: 'patientId',
          in: 'query',
          description: 'ID del paciente',
          schema: { type: 'integer' }
        },
        {
          name: 'donorId',
          in: 'query',
          description: 'ID del donador',
          schema: { type: 'integer' }
        },
        {
          name: 'status',
          in: 'query',
          description: 'Estado de la donación',
          schema: { type: 'string', enum: ['pending', 'completed', 'failed'] }
        }
      ],
      responses: {
        200: {
          description: 'Lista de donaciones',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Donation' }
                  },
                  pagination: {
                    type: 'object',
                    properties: {
                      total: { type: 'integer' },
                      limit: { type: 'integer' },
                      offset: { type: 'integer' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    post: {
      tags: ['Donaciones'],
      summary: 'Crear donación completa',
      description: 'Crea una nueva donación con datos completos del donador',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['amount', 'donorData'],
              properties: {
                amount: { type: 'number', minimum: 0.01, example: 150.00 },
                currency: { type: 'string', default: 'GTQ', example: 'GTQ' },
                donorData: {
                  type: 'object',
                  required: ['email'],
                  properties: {
                    name: { type: 'string', example: 'María' },
                    lastname: { type: 'string', example: 'González' },
                    email: { type: 'string', format: 'email', example: 'maria@example.com' },
                    phone: { type: 'string', example: '+502 1234-5678' },
                    country: { type: 'string', default: 'Guatemala', example: 'Guatemala' },
                    message: { type: 'string', example: 'Quiero ayudar a los niños' }
                  }
                },
                patientId: { type: 'integer', nullable: true, example: 1 },
                donationType: { type: 'string', enum: ['general', 'patient'], default: 'general' },
                paymentMethod: { type: 'string', example: 'credit_card' },
                notes: { type: 'string', example: 'Donación mensual' },
                isRecurring: { type: 'boolean', default: false },
                recurringFrequency: { type: 'string', enum: ['monthly', 'quarterly', 'yearly'] }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'Donación creada exitosamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/Donation' }
                }
              }
            }
          }
        },
        400: {
          description: 'Datos inválidos',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/donations/quick': {
    post: {
      tags: ['Donaciones'],
      summary: 'Donación rápida',
      description: 'Procesa una donación rápida desde la landing page',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['amount', 'donorName', 'donorEmail'],
              properties: {
                amount: { type: 'number', minimum: 0.01, example: 100.00 },
                currency: { type: 'string', default: 'GTQ', example: 'GTQ' },
                donorName: { type: 'string', example: 'Juan Pérez' },
                donorEmail: { type: 'string', format: 'email', example: 'juan@example.com' },
                donorPhone: { type: 'string', example: '+502 1234-5678' },
                donorCountry: { type: 'string', default: 'Guatemala', example: 'Guatemala' },
                message: { type: 'string', example: 'Donación para ayudar' },
                paymentMethod: { type: 'string', example: 'credit_card' }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'Donación rápida procesada',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string' },
                  data: {
                    type: 'object',
                    properties: {
                      donationId: { type: 'integer' },
                      amount: { type: 'number' },
                      currency: { type: 'string' },
                      donorId: { type: 'integer' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/donations/stats': {
    get: {
      tags: ['Donaciones'],
      summary: 'Estadísticas de donaciones',
      description: 'Obtiene estadísticas detalladas de las donaciones',
      parameters: [
        { $ref: '#/components/parameters/DateFrom' },
        { $ref: '#/components/parameters/DateTo' },
        {
          name: 'groupBy',
          in: 'query',
          description: 'Agrupar estadísticas por período',
          schema: { type: 'string', enum: ['day', 'week', 'month', 'year'] }
        },
        {
          name: 'currency',
          in: 'query',
          description: 'Filtrar por moneda',
          schema: { type: 'string' }
        }
      ],
      responses: {
        200: {
          description: 'Estadísticas de donaciones',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      total: { type: 'number', example: 15000.00 },
                      count: { type: 'integer', example: 150 },
                      average: { type: 'number', example: 100.00 },
                      byType: {
                        type: 'object',
                        properties: {
                          general: { type: 'number' },
                          patient: { type: 'number' }
                        }
                      },
                      byPeriod: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            period: { type: 'string' },
                            total: { type: 'number' },
                            count: { type: 'integer' }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/donations/{id}': {
    get: {
      tags: ['Donaciones'],
      summary: 'Obtener donación por ID',
      description: 'Obtiene los detalles de una donación específica',
      parameters: [{ $ref: '#/components/parameters/DonationId' }],
      responses: {
        200: {
          description: 'Donación encontrada',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: { $ref: '#/components/schemas/Donation' }
                }
              }
            }
          }
        },
        404: {
          description: 'Donación no encontrada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    },
    put: {
      tags: ['Donaciones'],
      summary: 'Actualizar donación',
      description: 'Actualiza las notas o estado de una donación',
      parameters: [{ $ref: '#/components/parameters/DonationId' }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                notes: { type: 'string', example: 'Donación procesada correctamente' },
                status: { type: 'string', enum: ['pending', 'completed', 'failed'] }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Donación actualizada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Success' }
            }
          }
        }
      }
    }
  },
  '/api/donations/patient/{patientId}': {
    get: {
      tags: ['Donaciones'],
      summary: 'Donaciones por paciente',
      description: 'Obtiene todas las donaciones realizadas para un paciente específico',
      parameters: [
        {
          name: 'patientId',
          in: 'path',
          required: true,
          description: 'ID del paciente',
          schema: { type: 'integer' }
        },
        { $ref: '#/components/parameters/DateFrom' },
        { $ref: '#/components/parameters/DateTo' },
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' }
      ],
      responses: {
        200: {
          description: 'Donaciones del paciente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Donation' }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

module.exports = paths;