export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'BharatRojgar Portal — Official REST API Documentation',
    version: '1.0.0',
    description: `
### 🚀 Overview
Welcome to the interactive Swagger / OpenAPI specification for the **BharatRojgar Government Job Portal**.

---

### 🛡️ Authentication Guide for Admin APIs
1. Navigate to the **Admin API Routes** section below.
2. Call **\`POST /admin/login\`** with demo admin credentials:
   - **Email:** \`admin@bharatrojgar.in\`
   - **Password:** set via ADMIN_PASSWORD in backend/.env
3. Copy the returned \`token\` value.
4. Click the green **Authorize 🔓** button at the top right of this page.
5. Paste the token into the value box and click **Authorize**.
6. All protected \`/admin/*\` endpoints will now automatically include your \`Authorization: Bearer <token>\` header!

---

### 🌐 Public API Routes
All endpoints under **\`/public/*\`** are completely open, unauthenticated, and designed for end-user web applications, mobile apps, and search crawlers.
    `,
    contact: {
      name: 'BharatRojgar Technical Architecture Team',
      url: 'https://bharatrojgar-portal.in/about',
      email: 'tech@bharatrojgar.in'
    }
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local Development Server'
    }
  ],
  tags: [
    {
      name: 'Admin API Routes',
      description: '🔒 Protected administrative operations for recruitment lifecycle, metrics, and inquiry resolution.'
    },
    {
      name: 'Public API Routes',
      description: '🌐 Open public APIs for job search, taxonomies, state directories, and candidate submissions.'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT Bearer token obtained from POST /admin/login'
      }
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            example: 'admin@bharatrojgar.in'
          },
          password: {
            type: 'string',
            example: 'your-password'
          }
        }
      },
      JobNotification: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'job-ts-police-2026' },
          slug: { type: 'string', example: 'ts-police-constable-recruitment-2026' },
          title: { type: 'string', example: 'TS Police Constable Recruitment 2026' },
          organization: { type: 'string', example: 'Telangana State Level Police Recruitment Board (TSLPRB)' },
          department: { type: 'string', example: 'Defence/Police' },
          state: { type: 'array', items: { type: 'string' }, example: ['Telangana'] },
          totalVacancies: { type: 'number', example: 7183 },
          qualifications: { type: 'array', items: { type: 'string' }, example: ['12th/10+2'] },
          postNames: { type: 'array', items: { type: 'string' }, example: ['Police Constable (Civil)', 'Police Constable (AR)'] },
          salaryDisplay: { type: 'string', example: '₹24,280 - ₹72,850' },
          notificationDate: { type: 'string', example: '2026-08-01' },
          lastDateToApply: { type: 'string', example: '2026-09-30' },
          officialApplyUrl: { type: 'string', example: 'https://www.tslprb.in' },
          status: { type: 'string', enum: ['Open', 'Upcoming', 'Closed'], example: 'Open' },
          isWalkIn: { type: 'boolean', example: false }
        }
      },
      CreateJobRequest: {
        type: 'object',
        required: ['title', 'organization', 'department', 'totalVacancies', 'lastDateToApply', 'officialApplyUrl'],
        properties: {
          title: { type: 'string', example: 'RRB Non-Technical Popular Categories 2026' },
          organization: { type: 'string', example: 'Railway Recruitment Control Board' },
          department: { type: 'string', example: 'Railway' },
          state: { type: 'array', items: { type: 'string' }, example: ['All India'] },
          totalVacancies: { type: 'number', example: 11558 },
          qualifications: { type: 'array', items: { type: 'string' }, example: ['Graduate'] },
          postNames: { type: 'array', items: { type: 'string' }, example: ['Station Master', 'Goods Train Manager'] },
          salaryDisplay: { type: 'string', example: 'Level 5 (₹29,200 - ₹92,300)' },
          notificationDate: { type: 'string', example: '2026-09-01' },
          lastDateToApply: { type: 'string', example: '2026-10-15' },
          officialApplyUrl: { type: 'string', example: 'https://www.rrbapply.gov.in/' },
          status: { type: 'string', enum: ['Open', 'Upcoming', 'Closed'], example: 'Open' },
          isWalkIn: { type: 'boolean', example: false },
          minAge: { type: 'number', example: 18 },
          maxAge: { type: 'number', example: 33 },
          overview: { type: 'string', example: 'Indian Railways has published official CEN notification for graduate NTPC posts.' },
          selectionProcess: { type: 'array', items: { type: 'string' }, example: ['CBT-1', 'CBT-2', 'CBAT', 'Document Verification'] },
          howToApply: { type: 'array', items: { type: 'string' }, example: ['Register on RRB portal', 'Pay application fee', 'Submit final form'] },
          vacancyDetails: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                post: { type: 'string' },
                vacancies: { type: 'number' },
                qualification: { type: 'string' },
                payScale: { type: 'string' }
              }
            }
          }
        }
      },
      ContactSubmission: {
        type: 'object',
        required: ['name', 'email', 'message'],
        properties: {
          name: { type: 'string', example: 'Ananya Sharma' },
          email: { type: 'string', example: 'ananya.sharma@gmail.com' },
          topic: { type: 'string', example: 'Job Detail Correction' },
          message: { type: 'string', example: 'Please update the age limit details for UPSC Assistant Commandant post.' }
        }
      },
      AlertSubscription: {
        type: 'object',
        required: ['email'],
        properties: {
          email: { type: 'string', example: 'aspirant2026@gmail.com' },
          preferredStates: { type: 'array', items: { type: 'string' }, example: ['Telangana', 'Andhra Pradesh'] },
          preferredQualifications: { type: 'array', items: { type: 'string' }, example: ['Graduate'] }
        }
      }
    }
  },
  paths: {
    // ========================================================
    // ADMIN API ROUTES
    // ========================================================
    '/admin/login': {
      post: {
        tags: ['Admin API Routes'],
        summary: 'Admin Login',
        description: 'Authenticates administrator credentials and returns a signed JWT Bearer Token.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Login successful. JWT token returned.',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Welcome back, Chief Portal Administrator',
                  data: {
                    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                    user: {
                      id: 'admin-1',
                      name: 'Chief Portal Administrator',
                      email: 'admin@bharatrojgar.in',
                      role: 'superadmin'
                    },
                    expiresIn: '24h'
                  },
                  timestamp: '2026-09-26T09:30:00.000Z'
                }
              }
            }
          },
          401: { description: 'Invalid email or password.' }
        }
      }
    },
    '/admin/logout': {
      post: {
        tags: ['Admin API Routes'],
        summary: 'Admin Logout',
        description: 'Invalidates or confirms client session logout.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Logged out successfully.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/me': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'Current Admin Profile',
        description: 'Retrieves current authenticated admin profile from token.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Authenticated admin profile.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/dashboard': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'Dashboard Overview & Metrics',
        description: 'Returns aggregated recruitment statistics, active vacancies, recent jobs, and pending inquiries.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Dashboard stats returned successfully.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/users': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'List Admin Team Users',
        description: 'Returns list of registered administrators and their roles.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Admin users returned.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/jobs': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'List Jobs (Admin View)',
        description: 'Search, filter, and paginate through all job notifications.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'query', in: 'query', description: 'Search term', schema: { type: 'string' } },
          { name: 'department', in: 'query', description: 'Department filter', schema: { type: 'string' } },
          { name: 'qualification', in: 'query', description: 'Qualification filter', schema: { type: 'string' } },
          { name: 'status', in: 'query', description: 'Job status', schema: { type: 'string', enum: ['Open', 'Upcoming', 'Closed'] } },
          { name: 'page', in: 'query', description: 'Page number', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', description: 'Page size limit', schema: { type: 'integer', default: 10 } }
        ],
        responses: {
          200: { description: 'Jobs list retrieved.' },
          401: { description: 'Unauthorized.' }
        }
      },
      post: {
        tags: ['Admin API Routes'],
        summary: 'Create Job Notification',
        description: 'Creates and publishes a new government recruitment notification.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateJobRequest' }
            }
          }
        },
        responses: {
          201: { description: 'Job notification created successfully.' },
          400: { description: 'Missing required fields.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/jobs/{id}': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'Get Single Job by Slug/ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'Job ID or Slug', schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Job details returned.' },
          404: { description: 'Job not found.' },
          401: { description: 'Unauthorized.' }
        }
      },
      put: {
        tags: ['Admin API Routes'],
        summary: 'Update Job Notification',
        description: 'Updates vacancy count, dates, or specifications of a job.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'Job ID or Slug', schema: { type: 'string' } }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateJobRequest' }
            }
          }
        },
        responses: {
          200: { description: 'Job updated successfully.' },
          404: { description: 'Job not found.' },
          401: { description: 'Unauthorized.' }
        }
      },
      delete: {
        tags: ['Admin API Routes'],
        summary: 'Delete Job Notification',
        description: 'Permanently removes a job notification from the portal.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'Job ID or Slug', schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Job deleted successfully.' },
          404: { description: 'Job not found.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/contact': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'List Candidate Inquiries',
        description: 'Lists all contact messages and feedback submitted by candidates.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Candidate inquiries returned.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/contact/{id}/resolve': {
      patch: {
        tags: ['Admin API Routes'],
        summary: 'Mark Inquiry Resolved',
        description: 'Updates an inquiry status to resolved.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'Inquiry ID', schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Inquiry marked as resolved.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },
    '/admin/subscriptions': {
      get: {
        tags: ['Admin API Routes'],
        summary: 'List Alert Subscribers',
        description: 'Retrieves all registered candidate email subscriptions.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Subscribers returned.' },
          401: { description: 'Unauthorized.' }
        }
      }
    },

    // ========================================================
    // PUBLIC API ROUTES
    // ========================================================
    '/public/jobs': {
      get: {
        tags: ['Public API Routes'],
        summary: 'Browse & Search Active Jobs',
        description: 'Public endpoint to query job notifications with extensive filtering, sorting, and pagination.',
        parameters: [
          { name: 'query', in: 'query', description: 'Free-text search (title, org, cadre)', schema: { type: 'string' } },
          { name: 'department', in: 'query', description: 'Department filter (Railway, Bank, SSC, UPSC, Defence/Police, etc.)', schema: { type: 'string' } },
          { name: 'qualification', in: 'query', description: 'Qualification filter (10th Pass, 12th/10+2, Graduate, B.Tech/BE, etc.)', schema: { type: 'string' } },
          { name: 'state', in: 'query', description: 'State name (Telangana, Andhra Pradesh, All India, etc.)', schema: { type: 'string' } },
          { name: 'status', in: 'query', description: 'Job status filter', schema: { type: 'string', enum: ['Open', 'Upcoming', 'Closed'] } },
          { name: 'isWalkIn', in: 'query', description: 'Filter walk-in recruitments only', schema: { type: 'boolean' } },
          { name: 'sortBy', in: 'query', description: 'Sort criteria', schema: { type: 'string', enum: ['latest', 'closing-soon', 'vacancies-desc', 'popular'] } },
          { name: 'page', in: 'query', description: 'Page number', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', description: 'Number of items per page', schema: { type: 'integer', default: 10 } }
        ],
        responses: {
          200: {
            description: 'Paginated job notifications with metadata.',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Retrieved 10 recruitment notifications',
                  data: [
                    {
                      id: 'job-ts-police-2026',
                      slug: 'ts-police-constable-recruitment-2026',
                      title: 'TS Police Constable Recruitment 2026',
                      organization: 'Telangana State Level Police Recruitment Board (TSLPRB)',
                      department: 'Defence/Police',
                      state: ['Telangana'],
                      totalVacancies: 7183,
                      qualifications: ['12th/10+2'],
                      postNames: ['Police Constable (Civil)', 'Police Constable (AR)'],
                      salaryDisplay: '₹24,280 - ₹72,850',
                      notificationDate: '2026-08-01',
                      lastDateToApply: '2026-09-30',
                      status: 'Open',
                      isWalkIn: false,
                      links: {
                        apply: 'https://www.tslprb.in',
                        portalDetails: '/jobs/ts-police-constable-recruitment-2026/'
                      }
                    }
                  ],
                  meta: {
                    page: 1,
                    limit: 10,
                    totalItems: 22,
                    totalPages: 3,
                    hasNextPage: true,
                    hasPrevPage: false
                  },
                  timestamp: '2026-09-26T09:30:00.000Z'
                }
              }
            }
          }
        }
      }
    },
    '/public/jobs/{slugOrId}': {
      get: {
        tags: ['Public API Routes'],
        summary: 'Get Single Job Details',
        description: 'Returns full specification, eligibility, vacancy table, age relaxations, application fee, and related jobs.',
        parameters: [
          { name: 'slugOrId', in: 'path', required: true, description: 'Job slug or unique ID', schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Full job details returned.' },
          404: { description: 'Job not found.' }
        }
      }
    },
    '/public/categories': {
      get: {
        tags: ['Public API Routes'],
        summary: 'Categories & Taxonomy Aggregations',
        description: 'Returns live counts for departments, qualifications, states, and statuses.',
        responses: {
          200: { description: 'Taxonomy counts returned.' }
        }
      }
    },
    '/public/states': {
      get: {
        tags: ['Public API Routes'],
        summary: 'List All 28 States & 8 UTs',
        description: 'Returns master directory of Indian states with PSC details, capital, and active vacancy counts.',
        parameters: [
          { name: 'region', in: 'query', description: 'Region filter (South, North, West, East, Central, North-East, UT)', schema: { type: 'string' } },
          { name: 'search', in: 'query', description: 'State or capital search', schema: { type: 'string' } },
          { name: 'isUnionTerritory', in: 'query', description: 'Filter Union Territories only', schema: { type: 'boolean' } }
        ],
        responses: {
          200: { description: 'States directory returned.' }
        }
      }
    },
    '/public/states/{slug}': {
      get: {
        tags: ['Public API Routes'],
        summary: 'Get State Details & Active Jobs',
        description: 'Returns official PSC links, details, and active jobs for a specific Indian state.',
        parameters: [
          { name: 'slug', in: 'path', required: true, description: 'State slug (e.g. telangana, andhra-pradesh, maharashtra)', schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'State details and matching jobs returned.' },
          404: { description: 'State not found.' }
        }
      }
    },
    '/public/contact': {
      post: {
        tags: ['Public API Routes'],
        summary: 'Submit Candidate Feedback / Correction',
        description: 'Submit an inquiry or correction report to the editorial team.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ContactSubmission' }
            }
          }
        },
        responses: {
          201: { description: 'Message received successfully.' },
          400: { description: 'Validation error (missing name, email or message).' }
        }
      }
    },
    '/public/subscriptions': {
      post: {
        tags: ['Public API Routes'],
        summary: 'Subscribe for Daily Job Alerts',
        description: 'Register candidate email for automated daily job alerts based on state/qualification preferences.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AlertSubscription' }
            }
          }
        },
        responses: {
          201: { description: 'Subscribed successfully.' },
          400: { description: 'Invalid email address.' }
        }
      }
    },
    '/public/health': {
      get: {
        tags: ['Public API Routes'],
        summary: 'System Health Check',
        description: 'Returns server uptime, memory consumption, node version, and system timestamp.',
        responses: {
          200: { description: 'Server is healthy.' }
        }
      }
    }
  }
};
