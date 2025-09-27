// src/config/swaggerPathsExtended.js
const extendedPaths = {
  // ==================== DONADORES ====================
  '/api/donors': {
    get: {
      tags: ['Donadores'],
      summary: 'Obtener todos los donadores',
      description: 'Lista todos los donadores registrados con filtros opcionales',
      parameters: [
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' },
        { $ref: '#/components/parameters/Search' },
        {
          name: 'country',
          in: 'query',
          description: 'Filtrar por país',
          schema: { type: 'string' }
        },
        {
          name: 'hasPhone',
          in: 'query',
          description: 'Filtrar donadores con teléfono',
          schema: { type: 'boolean' }
        },
        { $ref: '#/components/parameters/DateFrom' },
        { $ref: '#/components/parameters/DateTo' }
      ],
      responses: {
        200: {
          description: 'Lista de donadores',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Donor' }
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
    }
  },
  '/api/donors/stats': {
    get: {
      tags: ['Donadores'],
      summary: 'Estadísticas de donadores',
      description: 'Obtiene estadísticas de los donadores registrados',
      parameters: [
        { $ref: '#/components/parameters/DateFrom' },
        { $ref: '#/components/parameters/DateTo' }
      ],
      responses: {
        200: {
          description: 'Estadísticas de donadores',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      total: { type: 'integer', example: 250 },
                      newThisMonth: { type: 'integer', example: 15 },
                      byCountry: {
                        type: 'object',
                        additionalProperties: { type: 'integer' }
                      },
                      withPhone: { type: 'integer', example: 180 },
                      averageDonations: { type: 'number', example: 2.5 }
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
  '/api/donors/{id}': {
    get: {
      tags: ['Donadores'],
      summary: 'Obtener donador por ID',
      description: 'Obtiene la información completa de un donador específico',
      parameters: [{ $ref: '#/components/parameters/DonorId' }],
      responses: {
        200: {
          description: 'Donador encontrado',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: { $ref: '#/components/schemas/Donor' }
                }
              }
            }
          }
        },
        404: {
          description: 'Donador no encontrado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/donors/{id}/donations': {
    get: {
      tags: ['Donadores'],
      summary: 'Donaciones de un donador',
      description: 'Obtiene todas las donaciones realizadas por un donador específico',
      parameters: [
        { $ref: '#/components/parameters/DonorId' },
        { $ref: '#/components/parameters/DateFrom' },
        { $ref: '#/components/parameters/DateTo' },
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' }
      ],
      responses: {
        200: {
          description: 'Donaciones del donador',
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
                  summary: {
                    type: 'object',
                    properties: {
                      totalAmount: { type: 'number' },
                      totalDonations: { type: 'integer' },
                      averageAmount: { type: 'number' }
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

  // ==================== SUCURSALES ====================
  '/api/branches': {
    get: {
      tags: ['Sucursales'],
      summary: 'Obtener todas las sucursales',
      description: 'Lista todas las sucursales disponibles',
      responses: {
        200: {
          description: 'Lista de sucursales',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Branch' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/branches/{id}': {
    get: {
      tags: ['Sucursales'],
      summary: 'Obtener sucursal por ID',
      description: 'Obtiene la información de una sucursal específica',
      parameters: [{ $ref: '#/components/parameters/BranchId' }],
      responses: {
        200: {
          description: 'Sucursal encontrada',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: { $ref: '#/components/schemas/Branch' }
                }
              }
            }
          }
        },
        404: {
          description: 'Sucursal no encontrada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/branches/{id}/patients': {
    get: {
      tags: ['Sucursales'],
      summary: 'Pacientes por sucursal',
      description: 'Obtiene todos los pacientes de una sucursal específica',
      parameters: [
        { $ref: '#/components/parameters/BranchId' },
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' },
        {
          name: 'available',
          in: 'query',
          description: 'Filtrar por disponibilidad',
          schema: { type: 'boolean' }
        }
      ],
      responses: {
        200: {
          description: 'Pacientes de la sucursal',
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

  // ==================== ÁREAS MÉDICAS ====================
  '/api/areas': {
    get: {
      tags: ['Áreas Médicas'],
      summary: 'Obtener todas las áreas médicas',
      description: 'Lista todas las áreas médicas disponibles',
      responses: {
        200: {
          description: 'Lista de áreas médicas',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Area' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/areas/{id}': {
    get: {
      tags: ['Áreas Médicas'],
      summary: 'Obtener área médica por ID',
      description: 'Obtiene la información de un área médica específica',
      parameters: [{ $ref: '#/components/parameters/AreaId' }],
      responses: {
        200: {
          description: 'Área médica encontrada',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: { $ref: '#/components/schemas/Area' }
                }
              }
            }
          }
        },
        404: {
          description: 'Área médica no encontrada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/areas/{id}/patients': {
    get: {
      tags: ['Áreas Médicas'],
      summary: 'Pacientes por área médica',
      description: 'Obtiene todos los pacientes de un área médica específica',
      parameters: [
        { $ref: '#/components/parameters/AreaId' },
        { $ref: '#/components/parameters/Limit' },
        { $ref: '#/components/parameters/Offset' },
        {
          name: 'available',
          in: 'query',
          description: 'Filtrar por disponibilidad',
          schema: { type: 'boolean' }
        }
      ],
      responses: {
        200: {
          description: 'Pacientes del área médica',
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

  // ==================== UBICACIONES ====================
  '/api/locations/departments': {
    get: {
      tags: ['Ubicaciones'],
      summary: 'Obtener departamentos',
      description: 'Lista todos los departamentos disponibles',
      responses: {
        200: {
          description: 'Lista de departamentos',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Location' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/locations/departments/{id}/municipalities': {
    get: {
      tags: ['Ubicaciones'],
      summary: 'Municipios por departamento',
      description: 'Obtiene todos los municipios de un departamento específico',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'ID del departamento',
          schema: { type: 'integer' }
        }
      ],
      responses: {
        200: {
          description: 'Lista de municipios',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Location' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/api/locations/municipalities': {
    get: {
      tags: ['Ubicaciones'],
      summary: 'Obtener municipios',
      description: 'Lista todos los municipios disponibles',
      parameters: [
        {
          name: 'department',
          in: 'query',
          description: 'Filtrar por departamento',
          schema: { type: 'integer' }
        }
      ],
      responses: {
        200: {
          description: 'Lista de municipios',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Location' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },

  // ==================== AUTENTICACIÓN ====================
  '/api/auth/login': {
    post: {
      tags: ['Autenticación'],
      summary: 'Iniciar sesión',
      description: 'Autentica un usuario y devuelve un token JWT',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', format: 'email', example: 'admin@cadep.org' },
                password: { type: 'string', example: 'password123' }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Login exitoso',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Login exitoso' },
                  data: {
                    type: 'object',
                    properties: {
                      token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                      user: {
                        type: 'object',
                        properties: {
                          id: { type: 'integer', example: 1 },
                          email: { type: 'string', example: 'admin@cadep.org' },
                          role: { type: 'string', example: 'admin' }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        401: {
          description: 'Credenciales inválidas',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/auth/verify': {
    get: {
      tags: ['Autenticación'],
      summary: 'Verificar token',
      description: 'Verifica si el token JWT es válido',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'Token válido',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Token válido' },
                  data: {
                    type: 'object',
                    properties: {
                      userId: { type: 'integer' },
                      email: { type: 'string' },
                      role: { type: 'string' }
                    }
                  }
                }
              }
            }
          }
        },
        401: {
          description: 'Token inválido o expirado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    }
  },
  '/api/auth/refresh': {
    post: {
      tags: ['Autenticación'],
      summary: 'Renovar token',
      description: 'Renueva un token JWT válido',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'Token renovado',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      token: { type: 'string' }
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

  // ==================== IMÁGENES DE PACIENTES ====================
  '/api/patient-images/upload': {
    post: {
      tags: ['Imágenes de Pacientes'],
      summary: 'Subir imagen de paciente',
      description: 'Sube una nueva imagen para un paciente',
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                image: {
                  type: 'string',
                  format: 'binary',
                  description: 'Archivo de imagen'
                },
                patientId: {
                  type: 'integer',
                  description: 'ID del paciente'
                },
                description: {
                  type: 'string',
                  description: 'Descripción de la imagen'
                }
              },
              required: ['image', 'patientId']
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Imagen subida exitosamente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  message: { type: 'string' },
                  data: {
                    type: 'object',
                    properties: {
                      imageId: { type: 'integer' },
                      imageUrl: { type: 'string' },
                      patientId: { type: 'integer' }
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
  '/api/patient-images/{id}': {
    get: {
      tags: ['Imágenes de Pacientes'],
      summary: 'Obtener imagen por ID',
      description: 'Obtiene una imagen específica de paciente',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'ID de la imagen',
          schema: { type: 'integer' }
        }
      ],
      responses: {
        200: {
          description: 'Imagen encontrada',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      id: { type: 'integer' },
                      patientId: { type: 'integer' },
                      imageUrl: { type: 'string' },
                      description: { type: 'string' },
                      uploadDate: { type: 'string', format: 'date-time' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    delete: {
      tags: ['Imágenes de Pacientes'],
      summary: 'Eliminar imagen',
      description: 'Elimina una imagen de paciente',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'ID de la imagen',
          schema: { type: 'integer' }
        }
      ],
      responses: {
        200: {
          description: 'Imagen eliminada',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Success' }
            }
          }
        }
      }
    }
  },
  '/api/patient-images/patient/{patientId}': {
    get: {
      tags: ['Imágenes de Pacientes'],
      summary: 'Imágenes por paciente',
      description: 'Obtiene todas las imágenes de un paciente específico',
      parameters: [
        {
          name: 'patientId',
          in: 'path',
          required: true,
          description: 'ID del paciente',
          schema: { type: 'integer' }
        }
      ],
      responses: {
        200: {
          description: 'Imágenes del paciente',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'integer' },
                        imageUrl: { type: 'string' },
                        description: { type: 'string' },
                        uploadDate: { type: 'string', format: 'date-time' }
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
};

module.exports = extendedPaths;