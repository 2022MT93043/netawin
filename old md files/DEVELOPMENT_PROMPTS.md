# NetaWin - Complete End-to-End Development Prompts

## Phase 0: Project Setup & Infrastructure

### Prompt 0.1: Backend Project Initialization
```
Create a complete backend project structure for "nw-backend" with the following specifications:
- Framework: [Express.js/Node.js/FastAPI/Django - choose based on your requirements]
- Language: [TypeScript/Python/JavaScript - specify]
- Database: [MongoDB/PostgreSQL - specify]
- Key Features:
  * API route structure organized by modules
  * Middleware setup (authentication, error handling, logging, CORS)
  * Database connection and ORM/ODM setup
  * Environment configuration management (.env)
  * Request validation and sanitization
  * Error handling and response standardization
  * Request logging and monitoring setup
  * Rate limiting and security headers
- Project Structure:
  * src/routes/ - API endpoints
  * src/controllers/ - Business logic
  * src/models/ - Database schemas
  * src/middleware/ - Custom middleware
  * src/utils/ - Helper functions
  * src/config/ - Configuration files
  * tests/ - Unit and integration tests
- Include: package.json with all dependencies, .gitignore, README with setup instructions
```

### Prompt 0.2: Frontend Project Initialization
```
Create a complete frontend project structure for "nw-frontend" with the following specifications:
- Framework: [React/Vue/Angular - choose based on your requirements]
- Build Tool: [Vite/Webpack/Next.js - specify]
- Language: [TypeScript/JavaScript - specify]
- Styling: [Tailwind CSS/Material-UI/Styled Components - specify]
- Key Features:
  * Component architecture and folder structure
  * State management setup [Redux/Zustand/Context API - specify]
  * API client configuration and services
  * Authentication and authorization flow
  * Routing setup with protected routes
  * Environment configuration management
  * Error boundaries and error handling
  * Loading states and skeleton loaders
  * Toast/notification system
  * Form handling and validation
- Project Structure:
  * src/components/ - Reusable UI components
  * src/pages/ - Page components
  * src/services/ - API client services
  * src/store/ - State management
  * src/utils/ - Helper functions
  * src/hooks/ - Custom React hooks
  * src/types/ - TypeScript types
  * src/styles/ - Global styles
  * public/ - Static assets
- Include: package.json, .gitignore, .env.example, README with setup instructions
```

---

## Phase 1: API Design & Documentation

### Prompt 1.1: Complete API Specification
```
Create comprehensive API documentation with the following endpoints and specifications:

BASE URL: /api/v1

[For each endpoint in your API documentation, include:]
- Method: GET/POST/PUT/DELETE/PATCH
- Endpoint: /resource or /resource/:id
- Authentication: Required/Optional
- Request Body: Schema with data types and validations
- Query Parameters: List with types and defaults
- Response Schema: Success (200, 201) and Error (400, 401, 403, 404, 500)
- Example Request: Complete cURL or JSON
- Example Response: Complete JSON response
- Status Codes: All possible responses
- Error Handling: Specific error messages and codes
- Rate Limiting: If applicable
- Pagination: If applicable

Include all CRUD operations and business logic endpoints defined in the requirements.
Document data models, relationships, and constraints.
```

### Prompt 1.2: API Data Models & Schemas
```
Define complete data models with the following details for each entity:
- Entity Name: [e.g., User, Product, Order]
- Fields: Name, Type, Required, Validations, Constraints
- Relationships: References to other entities
- Indexes: Performance optimization
- Timestamps: createdAt, updatedAt
- Soft Delete: If applicable
- Validation Rules: Length, pattern, enum values
- Example Documents/Records: 2-3 sample data objects

Create schemas for:
[List all entities from your requirements]
```

---

## Phase 2: Backend Development

### Prompt 2.1: Database Schema & Models
```
Create complete database schema with models for: [list your entities]

For each model:
- Table/Collection name
- All fields with types and constraints
- Primary and foreign keys
- Indexes for performance
- Migrations (if SQL) or initial schema setup
- Seed data for testing

Ensure:
- Proper relationships defined
- Timestamps (createdAt, updatedAt)
- Data validation at DB level
- Soft deletes if required
```

### Prompt 2.2: Authentication & Authorization System
```
Implement complete authentication and authorization system:

Features:
- User registration endpoint
- User login endpoint with JWT token generation
- Token refresh mechanism
- Logout functionality
- Password reset flow
- Email verification (if required)
- Role-based access control (RBAC)
- Permission checks for endpoints
- Token validation middleware
- Secure password hashing
- Session management (if needed)

Include:
- Auth middleware to protect routes
- Auth service with all methods
- User model with password hashing
- Token management utilities
- Error handling for auth failures
- Rate limiting on auth endpoints
```

### Prompt 2.3: Core Business Logic Implementation
```
Implement all business logic endpoints defined in requirements:

For each feature/module:
1. Controller methods for handling requests
2. Service layer for business logic
3. Repository/DAO layer for database operations
4. Input validation and sanitization
5. Error handling and appropriate status codes
6. Request/Response logging
7. Transaction support where needed
8. Batch operations if required

Core modules to implement:
[List all major feature areas from your requirements]

For each endpoint:
- Input validation
- Business logic
- Database operations
- Response formatting
- Error scenarios
- Edge cases
```

### Prompt 2.4: Advanced Features
```
Implement advanced features:

- Caching strategy (Redis/In-memory)
- Background jobs/queue system (if needed)
- File upload handling (if needed)
- Search functionality with filters
- Sorting and pagination
- Bulk operations
- Data export functionality
- Audit logging and activity tracking
- Webhook support (if needed)
- API versioning
- Analytics/reporting (if needed)

Details:
[Provide specific requirements for each feature you need]
```

### Prompt 2.5: Testing & Quality Assurance
```
Create comprehensive test suite:

Unit Tests:
- Test all service layer methods
- Mock database calls
- Test error scenarios
- Test validations

Integration Tests:
- Test API endpoints
- Test database operations
- Test middleware
- Test complete workflows

E2E Tests (optional):
- Test critical user journeys
- Test error handling
- Test edge cases

Coverage Requirements:
- Minimum 80% code coverage
- All critical paths tested
- All error scenarios tested

Include:
- Test fixtures and factories
- Test utilities and helpers
- CI/CD integration ready
```

---

## Phase 3: Frontend Development

### Prompt 3.1: Pages & Layout Structure
```
Create all pages from requirements with:

Pages:
[List all pages from your design/requirements]

For each page:
1. Page component with proper structure
2. Layout component if needed
3. Header/Navigation setup
4. Footer setup
5. Responsive design for mobile/tablet/desktop
6. Loading states
7. Error states
8. Empty states (when no data)
9. SEO setup (meta tags, title)
10. Breadcrumbs if applicable

Include:
- Navigation component with menu items
- Routing setup for all pages
- Protected routes where needed
- Redirect logic for unauthorized access
```

### Prompt 3.2: Reusable Components
```
Create all reusable UI components:

🎨 DESIGN PRINCIPLE: Never use standard dark-mode or generic gray-900 backgrounds.
Instead, use custom branded colors specified in your requirements.

Components to create:
[List components like: Button, Form, Modal, Card, Table, etc. from your design]

For each component:
- Props with TypeScript types
- Default props
- Multiple variants (primary, secondary, danger, etc.)
- Sizes (small, medium, large)
- States (normal, hover, active, disabled, loading)
- Full TypeScript type definitions
- Storybook stories (optional)
- Unit tests

Include:
- Form components (Input, TextArea, Select, CheckBox, Radio)
- Layout components (Container, Grid, Flex, Stack)
- Feedback components (Toast, Modal, Alert, Badge)
- Data Display (Table, Card, List, Pagination)
- Navigation (Menu, Tabs, Breadcrumb, Stepper)
```

### Prompt 3.3: State Management Setup
```
Configure complete state management system:

Implement:
- [Redux/Zustand/Context - specify] setup
- Store structure organized by features
- Actions/Reducers for all features
- Selectors for accessing state
- Async thunk/middleware for API calls
- Error state management
- Loading state management
- Cache invalidation strategy

Store Structure:
[For each feature from requirements]
- State shape
- Actions
- Reducers
- Selectors
- API integration

Include:
- DevTools integration
- Persist strategy (localStorage if needed)
- Middleware setup
```

### Prompt 3.4: API Integration & Services
```
Create complete API service layer:

Setup:
- Axios/Fetch configured with base URL
- Request/Response interceptors
- Error handling and retry logic
- Token management and refresh
- Request/Response logging
- Timeout handling
- Network error handling

Create services for:
[For each feature/module]
- All CRUD operations
- Custom endpoints from API spec
- Pagination handling
- Filter and sort parameters
- File upload if needed
- Batch operations if needed

Features:
- TypeScript types for all responses
- Error handling with proper messages
- Loading states
- Caching where appropriate
- Retry logic for failed requests
```

### Prompt 3.5: Forms & Validation
```
Create all forms with complete validation:

Forms to create:
[List all forms: Login, Register, Create/Edit forms, etc.]

For each form:
1. Form component with all fields
2. Input validation rules
3. Error message display
4. Submit handling
5. Loading state during submission
6. Success/Error feedback
7. Form reset functionality
8. Accessibility (labels, ARIA attributes)
9. TypeScript types for form data

Validation:
- Client-side validation
- Server-side validation error handling
- Field-level and form-level validation
- Custom validators where needed
- Real-time validation feedback
```

### Prompt 3.6: Authentication UI & Flow
```
Implement complete authentication UI:

Pages:
- Login page
- Register page
- Forgot password page
- Reset password page
- Email verification page (if needed)
- Profile/Account page

Features:
- Login form with validation
- Registration form with terms agreement
- Password strength indicator
- Forgot password flow
- Remember me functionality
- Session timeout handling
- Token refresh handling
- Logout confirmation
- Profile management
- Change password
- Account settings

Integration:
- API service for all auth endpoints
- State management for user/auth
- Protected routes setup
- Redirect logic after login/logout
- Persistent login (localStorage/cookies)
- Error message display
```

### Prompt 3.7: Testing & Storybook
```
Create comprehensive testing setup:

Unit Tests:
- Component rendering tests
- Props and state tests
- User interaction tests
- Conditional rendering tests
- Snapshot tests where appropriate

Integration Tests:
- Form submission flow
- API integration tests
- Navigation flow tests
- State management tests

E2E Tests (optional):
- Complete user journeys
- Login flow
- Feature workflows
- Error scenarios

Include:
- Test utilities and helpers
- Mock API responses
- Mock components where needed
- Test data factories

Storybook (optional):
- Story for each component
- Interactive prop controls
- Usage documentation
```

---

## Phase 4: Integration & Deployment

### Prompt 4.1: Frontend-Backend Integration
```
Complete integration between frontend and backend:

Setup:
- CORS configuration on backend
- API base URL configuration for different environments
- Request/Response interceptors
- Error handling and user feedback
- Loading and skeleton states
- Pagination and filtering
- Search functionality
- File uploads if needed
- Real-time updates if needed (WebSocket, polling, etc.)

Testing:
- Integration tests between frontend and backend
- Test all API calls
- Test error scenarios
- Test edge cases
```

### Prompt 4.2: Environment Configuration
```
Setup environment configuration for all stages:

Development:
- .env.development with local API URLs
- Debug logging enabled
- CORS permissive settings
- Seed data setup

Staging:
- .env.staging with staging API URLs
- Debug logging
- Full feature set enabled
- Sample data available

Production:
- .env.production with production API URLs
- Error reporting enabled
- Performance monitoring
- Security headers configured
- HTTPS enforced

Include:
- Environment variable documentation
- Example .env files
- Configuration loading strategy
- Secret management
```

### Prompt 4.3: Documentation
```
Create complete project documentation:

Backend Documentation:
- Setup and installation
- Configuration guide
- API documentation (Swagger/OpenAPI)
- Database schema diagram
- Project structure explanation
- How to add new endpoints
- Testing guide
- Deployment guide
- Troubleshooting guide

Frontend Documentation:
- Setup and installation
- Component library documentation
- State management guide
- API integration guide
- Styling guide
- How to add new pages/components
- Testing guide
- Deployment guide
- Browser support

General:
- Architecture overview
- Development workflow
- Code style guide
- Commit message conventions
- Git branching strategy
```

### Prompt 4.4: Docker & Containerization
```
Create Docker setup for containerization:

Backend:
- Dockerfile for backend service
- Multi-stage build for optimization
- .dockerignore file
- Health check endpoint
- Proper signal handling

Frontend:
- Dockerfile for frontend (nginx-based)
- Build stage and serve stage
- .dockerignore file
- Nginx configuration for SPA routing

Docker Compose:
- Services: backend, frontend, database
- Environment variables
- Volume mounts
- Network configuration
- Health checks

Include:
- Development docker-compose.yml
- Production docker-compose.yml
- Environment setup in Docker
```

### Prompt 4.5: CI/CD Pipeline
```
Setup CI/CD pipeline:

GitHub Actions / Jenkins / GitLab CI (specify):

On Push/PR:
- Linting and code quality checks
- Unit tests
- Integration tests
- Build verification
- Code coverage reports

On Merge to Main:
- All tests
- Build production images
- Push to registry
- Deploy to staging
- Smoke tests

On Production Release:
- Deploy to production
- Health checks
- Rollback plan

Include:
- Workflow configuration
- Test coverage requirements
- Build scripts
- Deployment scripts
- Secrets management
```

### Prompt 4.6: Monitoring & Logging
```
Setup production monitoring and logging:

Backend:
- Application logging (debug, info, error levels)
- Request/Response logging
- Error tracking (Sentry/similar)
- Performance monitoring (APM)
- Database query logging and monitoring
- API response time monitoring
- Error rate monitoring
- Health check endpoints
- Metrics exposure (Prometheus if needed)

Frontend:
- Error logging and reporting
- User action tracking (optional)
- Performance monitoring
- Page load time tracking
- Frontend error boundaries
- Crash reporting

Include:
- Logging configuration
- Error reporting setup
- Monitoring dashboards
- Alerting rules
- Log retention policy
```

---

## Phase 5: Review & Polish

### Prompt 5.1: Code Quality & Standards
```
Review and improve code quality:

Backend:
- Code formatting (Prettier/ESLint)
- TypeScript strict mode
- Remove unused code
- Optimize imports
- Add comments for complex logic
- Consistent naming conventions
- Error handling coverage
- Security review
- Performance optimization

Frontend:
- Code formatting (Prettier/ESLint)
- TypeScript strict mode
- Remove unused imports/components
- Optimize component rendering
- Optimize images and assets
- Lazy loading for routes/components
- Remove console logs in production
- Consistent naming conventions
- Performance optimization
```

### Prompt 5.2: Security Review
```
Comprehensive security review and hardening:

Backend:
- SQL/NoSQL injection prevention
- XSS prevention
- CSRF protection
- Authentication security review
- Authorization checks
- Input validation and sanitization
- Password hashing verification
- Token security
- API rate limiting
- HTTPS/TLS enforcement
- Security headers (HSTS, X-Frame-Options, etc.)
- Dependency vulnerability check

Frontend:
- XSS prevention
- CSRF token handling
- Secure storage of tokens
- Dependency vulnerability check
- Content Security Policy
- CORS handling
- Secure HTTP headers
```

### Prompt 5.3: Performance Optimization
```
Performance optimization across the stack:

Backend:
- Database query optimization
- Caching implementation
- API response compression
- Pagination for large datasets
- Async operations for heavy tasks
- Connection pooling
- Load balancing setup

Frontend:
- Code splitting and lazy loading
- Image optimization
- Asset minification
- CSS/JS bundling optimization
- Lighthouse audit
- Core Web Vitals improvement
- Memoization of expensive computations
- Virtual scrolling for long lists
```

### Prompt 5.4: User Experience & Testing
```
User experience enhancement and testing:

UX Improvements:
- Loading skeletons
- Error boundaries
- Empty states
- No internet connection handling
- Session timeout handling
- Graceful degradation
- Accessibility (WCAG 2.1 AA)
- Mobile responsiveness
- Dark mode (if applicable)

Testing:
- Manual testing checklist
- Cross-browser testing
- Mobile device testing
- Accessibility testing
- Performance testing
- Load testing
- Security testing
```

---

## Phase 6: Delivery & Handover

### Prompt 6.1: Pre-Launch Checklist
```
Final pre-launch verification:

Code Quality:
- ☐ All tests passing
- ☐ Code coverage > 80%
- ☐ No linting errors
- ☐ No TypeScript errors
- ☐ No console errors/warnings in production build

Security:
- ☐ Security review completed
- ☐ Dependencies updated
- ☐ No known vulnerabilities
- ☐ Secrets not in code
- ☐ HTTPS/TLS configured
- ☐ Headers configured

Performance:
- ☐ Lighthouse score > 90
- ☐ API response times acceptable
- ☐ Database queries optimized
- ☐ Bundle size optimized

Functionality:
- ☐ All features implemented
- ☐ All endpoints tested
- ☐ All forms validated
- ☐ Error scenarios handled
- ☐ Edge cases covered

Documentation:
- ☐ API documentation complete
- ☐ Setup instructions clear
- ☐ Deployment guide ready
- ☐ Troubleshooting guide ready
- ☐ Architecture documentation complete

Deployment:
- ☐ Staging environment tested
- ☐ Database migrations tested
- ☐ Backup strategy in place
- ☐ Rollback plan defined
- ☐ Monitoring setup complete
```

### Prompt 6.2: Deployment & Production Setup
```
Production deployment and infrastructure:

Backend Deployment:
- Server/Cloud setup (AWS/GCP/Azure/DigitalOcean)
- Database hosting and backups
- Environment variables configured
- SSL/TLS certificates
- Domain and DNS setup
- Load balancer setup
- Auto-scaling configuration
- Health checks configured
- Monitoring and alerting

Frontend Deployment:
- CDN setup for static assets
- SSL/TLS certificates
- Domain and DNS setup
- Cache invalidation strategy
- Performance monitoring
- Error reporting
- Analytics setup

Post-Deployment:
- Smoke tests
- Verify all endpoints
- Check monitoring systems
- Review logs
- Database integrity check
```

### Prompt 6.3: Knowledge Transfer & Documentation
```
Prepare for knowledge transfer and handover:

Documentation Package:
- Architecture documentation
- API documentation with examples
- Database schema documentation
- Deployment procedures
- Monitoring and logging guide
- Incident response guide
- Troubleshooting guide
- Feature description and usage

Training Materials:
- Setup instructions video/document
- Feature walkthrough
- Common issues and solutions
- Development workflow guide
- Code organization explanation
- How to add new features
- How to deploy updates

Knowledge Base:
- FAQs
- Common issues and solutions
- Performance tips
- Security best practices
- Maintenance schedule
```

---

## Usage Instructions

1. **Customize the prompts** with your specific requirements from your design and API documentation
2. **Replace placeholders** in [square brackets] with your actual:
   - Technology choices (frameworks, languages, databases)
   - Entity names and features
   - Specific business requirements
   - Module/feature names
3. **Use prompts sequentially** or in parallel depending on your preference
4. **Reference your documentation** while creating each prompt to ensure no requirements are missed
5. **Iterate and refine** based on AI responses - ask for clarifications or improvements
6. **Test thoroughly** at each phase
7. **Document decisions** and keep track of completions

---

## Key Areas to Fill From Your Documentation

Before using these prompts, extract from your requirements/design/API docs:

### From Requirements:
- [ ] List of all entities/resources
- [ ] List of all features
- [ ] User roles and permissions
- [ ] Business rules and validations
- [ ] Non-functional requirements (performance, scalability, security)
- [ ] Third-party integrations needed
- [ ] File upload/processing requirements
- [ ] Reporting/analytics requirements

### From Design Documentation:
- [ ] Technology stack choices
- [ ] Database design
- [ ] System architecture
- [ ] Integration points
- [ ] UI/UX wireframes or mockups
- [ ] Color scheme and branding

### From API Documentation:
- [ ] All endpoints (method, path, parameters)
- [ ] Request/response schemas
- [ ] Authentication mechanism
- [ ] Error codes and messages
- [ ] Rate limiting rules
- [ ] Pagination strategy

---

## Notes

- These prompts are comprehensive but can be broken into smaller, more specific prompts
- You can use follow-up prompts to refine AI outputs
- Keep prompts focused - don't combine unrelated features in one prompt
- Test incrementally rather than waiting for everything to be generated
- Review AI outputs carefully and request revisions if needed
- Version control everything from the start
