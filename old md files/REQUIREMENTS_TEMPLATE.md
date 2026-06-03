# NetaWin - Requirements Extraction & Organization Template

**Purpose**: Fill this template with information from your Requirements, Design, and API documentation BEFORE using the development prompts. This ensures you don't miss any requirement.

---

## 1. PROJECT OVERVIEW

**Project Name**: netawin
**Backend**: nw-backend
**Frontend**: nw-frontend
**Description**: [From your requirements]

**Key Objectives**:
- [ ] Objective 1: 
- [ ] Objective 2: 
- [ ] Objective 3: 

**Target Users**: [Who will use the application?]
**Expected Scale**: [Number of users, data volume, requests per second, etc.]

---

## 2. TECHNOLOGY STACK DECISIONS

### Backend
- **Language**: [ ] TypeScript [ ] JavaScript [ ] Python [ ] Other: ________
- **Framework**: [ ] Express [ ] NestJS [ ] Django [ ] FastAPI [ ] Other: ________
- **Database**: [ ] MongoDB [ ] PostgreSQL [ ] MySQL [ ] Other: ________
- **ORM/ODM**: [ ] Prisma [ ] Mongoose [ ] SQLAlchemy [ ] Other: ________
- **Authentication**: [ ] JWT [ ] OAuth [ ] Session [ ] Other: ________
- **Package Manager**: [ ] npm [ ] yarn [ ] pip [ ] Other: ________

### Frontend
- **Framework**: [ ] React [ ] Vue [ ] Angular [ ] Svelte [ ] Other: ________
- **Language**: [ ] TypeScript [ ] JavaScript
- **Build Tool**: [ ] Vite [ ] Create React App [ ] Next.js [ ] Angular CLI [ ] Other: ________
- **State Management**: [ ] Redux [ ] Zustand [ ] Context API [ ] Pinia [ ] Vuex [ ] Other: ________
- **UI Library/Framework**: [ ] Tailwind [ ] Material-UI [ ] Bootstrap [ ] Ant Design [ ] Other: ________
- **Form Library**: [ ] React Hook Form [ ] Formik [ ] Other: ________
- **HTTP Client**: [ ] Axios [ ] Fetch API [ ] React Query [ ] Other: ________

---

## 3. ENTITIES & DATA MODELS

List all entities/resources in your application:

### Entity 1: _______________
- **Description**: 
- **Primary Use**: 
- **Fields**:
  - [ ] id (UUID/ObjectId)
  - [ ] ______________ (type: ________, required: ☐)
  - [ ] ______________ (type: ________, required: ☐)
  - [ ] createdAt (timestamp)
  - [ ] updatedAt (timestamp)
- **Relationships**: 
  - [ ] One-to-One with: __________
  - [ ] One-to-Many with: __________
  - [ ] Many-to-Many with: __________
- **Validations**: 
- **Indexes needed**: 
- **Soft delete**: [ ] Yes [ ] No

### Entity 2: _______________
[Repeat above for each entity]

**Total Entities**: ______

---

## 4. USER ROLES & PERMISSIONS

### Roles
- [ ] Role 1: ________________ (Description: _______________)
- [ ] Role 2: ________________ (Description: _______________)
- [ ] Role 3: ________________ (Description: _______________)

### Permission Matrix

| Feature/Endpoint | Role 1 | Role 2 | Role 3 | Role 4 |
|------------------|--------|--------|--------|--------|
| View Dashboard   |   ☐    |   ☐    |   ☐    |   ☐    |
| Create Item      |   ☐    |   ☐    |   ☐    |   ☐    |
| Edit Own Item    |   ☐    |   ☐    |   ☐    |   ☐    |
| Edit Any Item    |   ☐    |   ☐    |   ☐    |   ☐    |
| Delete Item      |   ☐    |   ☐    |   ☐    |   ☐    |
| Manage Users     |   ☐    |   ☐    |   ☐    |   ☐    |
| View Reports     |   ☐    |   ☐    |   ☐    |   ☐    |

---

## 5. KEY FEATURES & WORKFLOWS

### Feature 1: ___________________________
**Priority**: [ ] High [ ] Medium [ ] Low
**Description**: 
**User Flow**: 
  1. Step 1: 
  2. Step 2: 
  3. Step 3: 
**Related Entities**: 
**API Endpoints Needed**:
  - [ ] GET /api/v1/__________ (List)
  - [ ] GET /api/v1/__________/:id (Detail)
  - [ ] POST /api/v1/__________ (Create)
  - [ ] PUT /api/v1/__________/:id (Update)
  - [ ] DELETE /api/v1/__________/:id (Delete)
**Frontend Pages**:
  - [ ] List Page
  - [ ] Detail Page
  - [ ] Create/Edit Page
**Business Rules**:
  - Rule 1: 
  - Rule 2: 
**Validations**:
  - [ ] Field 1: 
  - [ ] Field 2: 
**Error Scenarios**:
  - [ ] Scenario 1: Expected behavior
  - [ ] Scenario 2: Expected behavior 

### Feature 2: ___________________________
[Repeat above for each feature]

**Total Features**: ______

---

## 6. API ENDPOINTS SPECIFICATION

### Authentication Endpoints
```
POST /api/v1/auth/register
- Body: { email, password, name }
- Response: { user: {}, token: "" }
- Errors: [ ] 400 duplicate email [ ] 422 validation [ ] 500 server error

POST /api/v1/auth/login
- Body: { email, password }
- Response: { user: {}, token: "" }
- Errors: [ ] 401 invalid credentials [ ] 422 validation

POST /api/v1/auth/refresh
- Headers: Authorization: Bearer token
- Response: { token: "" }
- Errors: [ ] 401 invalid token

POST /api/v1/auth/logout
- Headers: Authorization: Bearer token
- Response: { message: "Logged out" }
- Errors: [ ] 401 unauthorized

[Document all other auth endpoints here]
```

### [Feature Name] Endpoints
```
GET /api/v1/[resource]
- Auth: [ ] Required [ ] Optional [ ] Public
- Query Params: 
  - [ ] page (default: 1)
  - [ ] limit (default: 20)
  - [ ] sort (default: -createdAt)
  - [ ] filter[field] (optional)
- Response: { data: [], total: 0, page: 1, limit: 20 }
- Errors: [ ] 400 [ ] 401 [ ] 500

GET /api/v1/[resource]/:id
- Auth: [ ] Required [ ] Optional [ ] Public
- Response: { data: {} }
- Errors: [ ] 404 not found [ ] 401 [ ] 500

POST /api/v1/[resource]
- Auth: [ ] Required [ ] Optional [ ] Public
- Body: { field1, field2, ... }
- Response: { data: {} }
- Errors: [ ] 400 validation [ ] 401 [ ] 409 conflict [ ] 500

PUT /api/v1/[resource]/:id
- Auth: [ ] Required [ ] Optional [ ] Public
- Body: { field1, field2, ... }
- Response: { data: {} }
- Errors: [ ] 400 validation [ ] 401 [ ] 404 [ ] 500

DELETE /api/v1/[resource]/:id
- Auth: [ ] Required [ ] Optional [ ] Public
- Response: { message: "Deleted" }
- Errors: [ ] 401 [ ] 404 [ ] 500

[Document all other endpoints here]
```

**Total Endpoints**: ______

---

## 7. AUTHENTICATION & AUTHORIZATION

**Authentication Type**: 
- [ ] JWT Token-based
- [ ] Session-based
- [ ] OAuth2
- [ ] Custom

**Token Configuration** (if JWT):
- **Token Type**: [ ] Access Token [ ] Refresh Token [ ] Both
- **Expiration**: ________ minutes/hours
- **Algorithm**: [ ] HS256 [ ] RS256 [ ] Other: ________
- **Issuer**: 
- **Audience**: 

**Password Requirements**:
- [ ] Minimum length: _____ characters
- [ ] Requires uppercase: [ ] Yes [ ] No
- [ ] Requires lowercase: [ ] Yes [ ] No
- [ ] Requires numbers: [ ] Yes [ ] No
- [ ] Requires special chars: [ ] Yes [ ] No

**Security Features Needed**:
- [ ] Password reset via email
- [ ] Email verification on signup
- [ ] Two-factor authentication
- [ ] Session management
- [ ] Rate limiting on auth endpoints
- [ ] Account lockout after failed attempts
- [ ] Remember me functionality
- [ ] Social login (specify: ______________)

---

## 8. FILE HANDLING & UPLOADS

**File Upload Features**:
- [ ] User avatars/profiles
- [ ] Document uploads
- [ ] Image gallery
- [ ] Bulk CSV/Excel imports
- [ ] Other: ______________

**For each upload type**:

### Upload Type: _______________
- **Allowed file types**: ________________
- **Max file size**: ________ MB
- **Storage location**: [ ] Local disk [ ] Cloud (AWS S3/GCS/Azure)
- **Access**: [ ] Public [ ] Private [ ] Authenticated only
- **Processing needed**: 
  - [ ] Resize images
  - [ ] Generate thumbnails
  - [ ] Virus scan
  - [ ] Other: ______________
- **Retention**: [ ] Forever [ ] Delete after _______ days

---

## 9. INTEGRATIONS & THIRD-PARTY SERVICES

- [ ] Email service (SendGrid, AWS SES, etc): ______________
- [ ] SMS service: ______________
- [ ] Payment gateway (Stripe, PayPal, etc): ______________
- [ ] Cloud storage (AWS S3, GCS, etc): ______________
- [ ] Analytics (Google Analytics, Mixpanel, etc): ______________
- [ ] Error tracking (Sentry, Rollbar, etc): ______________
- [ ] Monitoring (DataDog, New Relic, etc): ______________
- [ ] Other integrations: ______________

---

## 10. REPORTING & ANALYTICS

**Reports Needed**:
- [ ] Report 1: ______________ (Frequency: [ ] Daily [ ] Weekly [ ] Monthly [ ] On-demand)
- [ ] Report 2: ______________ (Frequency: [ ] Daily [ ] Weekly [ ] Monthly [ ] On-demand)
- [ ] Report 3: ______________ (Frequency: [ ] Daily [ ] Weekly [ ] Monthly [ ] On-demand)

**Metrics to Track**:
- [ ] User growth
- [ ] Feature usage
- [ ] API performance
- [ ] Error rates
- [ ] Conversion funnels
- [ ] Other: ______________

**Analytics Tool**: [ ] Google Analytics [ ] Mixpanel [ ] Custom [ ] Other: ______________

---

## 11. PERFORMANCE & SCALABILITY REQUIREMENTS

**Expected Scale**:
- **Initial Users**: ________
- **Expected Users (1 year)**: ________
- **Requests/second**: ________
- **Data Storage**: ________ GB
- **Peak concurrent users**: ________

**Performance Targets**:
- [ ] API response time: < ________ ms (90th percentile)
- [ ] Page load time: < ________ s (First Contentful Paint)
- [ ] Availability target: ________ % uptime
- [ ] Lighthouse score: > ________

**Caching Strategy**:
- [ ] Page caching (Frontend)
- [ ] API response caching
- [ ] Database query caching
- [ ] CDN for static assets
- [ ] Cache invalidation strategy: ______________

**Scalability Needs**:
- [ ] Horizontal scaling
- [ ] Vertical scaling
- [ ] Auto-scaling based on load
- [ ] Database replication
- [ ] Read replicas

---

## 12. SECURITY REQUIREMENTS

**Data Security**:
- [ ] Encryption at rest (Database)
- [ ] Encryption in transit (HTTPS/TLS)
- [ ] Field-level encryption for sensitive data
- [ ] Tokenization for PII
- [ ] Data anonymization for logs

**Compliance**:
- [ ] GDPR
- [ ] CCPA
- [ ] HIPAA
- [ ] PCI DSS
- [ ] SOC 2
- [ ] Other: ______________

**Security Features**:
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] IP whitelisting
- [ ] API key management
- [ ] Audit logging
- [ ] Security headers (HSTS, CSP, etc.)
- [ ] CORS configuration

**Backup & Disaster Recovery**:
- [ ] Database backup frequency: ________
- [ ] Backup retention: ________
- [ ] Recovery time objective (RTO): ________
- [ ] Recovery point objective (RPO): ________
- [ ] Disaster recovery plan: [ ] Yes [ ] No

---

## 13. FRONTEND PAGES & SCREENS

**Main Pages**:
- [ ] Login page
- [ ] Register page
- [ ] Dashboard/Home page
- [ ] Profile page
- [ ] Settings page
- [ ] [Custom page 1]: ______________
- [ ] [Custom page 2]: ______________
- [ ] [Custom page 3]: ______________
- [ ] Error pages (404, 500, etc.)

**Data Pages** (CRUD interfaces):
- [ ] [Entity 1] List page with filters/search/sort
- [ ] [Entity 1] Detail/View page
- [ ] [Entity 1] Create page
- [ ] [Entity 1] Edit page
- [ ] [Entity 2] List page with filters/search/sort
- [ ] [Entity 2] Detail/View page
- [ ] [Entity 2] Create page
- [ ] [Entity 2] Edit page

**Special Pages**:
- [ ] Import/Export page
- [ ] Reporting/Analytics page
- [ ] Admin page
- [ ] Audit log page
- [ ] [Other]: ______________

**Responsive Design**:
- [ ] Desktop (1920px+)
- [ ] Tablet (768px - 1024px)
- [ ] Mobile (320px - 767px)
- [ ] PWA capabilities
- [ ] Offline support

---

## 14. DESIGN & BRANDING

**🎨 IMPORTANT DESIGN PRINCIPLE**:
- **Never use standard dark-mode or generic gray-900 backgrounds**
- Use custom, branded colors instead of default theme colors
- Create unique visual identity instead of generic UI

**Color Scheme**:
- **Primary Color**: 
- **Secondary Color**: 
- **Accent Color**: 
- **Text Color**: 
- **Background Color**: 

**Typography**:
- **Font Family**: 
- **Heading Font**: 
- **Body Font**: 

**Branding Elements**:
- [ ] Logo provided
- [ ] Brand guidelines document provided
- [ ] Favicon provided
- [ ] Color palette exported

**Design System**:
- [ ] Design system/component library exists
- [ ] Figma/Adobe XD file provided
- [ ] Wireframes provided
- [ ] High-fidelity mockups provided

---

## 15. TESTING REQUIREMENTS

**Testing Strategy**:
- [ ] Unit tests (Target coverage: ______%)
- [ ] Integration tests
- [ ] E2E tests
- [ ] Performance tests
- [ ] Load tests
- [ ] Security tests
- [ ] Accessibility tests

**Devices to Test**:
- [ ] Chrome (Desktop)
- [ ] Firefox (Desktop)
- [ ] Safari (Desktop & iOS)
- [ ] Edge (Desktop)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)
- [ ] Tablets

**Testing Tools**:
- [ ] Jest
- [ ] React Testing Library / Vue Test Utils
- [ ] Playwright / Cypress
- [ ] Others: ______________

---

## 16. DEPLOYMENT & INFRASTRUCTURE

**Hosting Platform**:
- [ ] AWS
- [ ] Google Cloud
- [ ] Azure
- [ ] DigitalOcean
- [ ] Heroku
- [ ] Vercel (Frontend)
- [ ] Other: ______________

**Backend Deployment**:
- **Server Type**: [ ] EC2 [ ] Cloud Run [ ] App Service [ ] Droplet [ ] Other: ________
- **Container**: [ ] Docker [ ] Kubernetes [ ] Serverless [ ] Traditional VM
- **Database Hosting**: [ ] Managed (RDS, Cloud SQL) [ ] Self-hosted [ ] Atlas
- **Environment Count**: [ ] Development [ ] Staging [ ] Production [ ] Other: ________

**Frontend Deployment**:
- **CDN**: [ ] CloudFront [ ] Cloud CDN [ ] Cloudflare [ ] Vercel [ ] Netlify [ ] Other: ________
- **Static Hosting**: [ ] S3 [ ] Cloud Storage [ ] Vercel [ ] Netlify [ ] Traditional web server

**CI/CD Pipeline**:
- [ ] GitHub Actions
- [ ] GitLab CI
- [ ] Jenkins
- [ ] CircleCI
- [ ] Other: ______________

---

## 17. MONITORING & LOGGING

**Application Logging**:
- [ ] Centralized logging (CloudWatch, ELK, etc)
- [ ] Log retention: ________ days
- [ ] Log levels: [ ] Debug [ ] Info [ ] Warn [ ] Error
- [ ] Structured logging: [ ] Yes [ ] No

**Error Tracking**:
- [ ] Error reporting service: Sentry [ ] Rollbar [ ] Other: ________
- [ ] Alert thresholds:
  - Error rate: ________%
  - Response time: ________ ms
  - Availability: ________%

**Performance Monitoring**:
- [ ] APM tool: [ ] DataDog [ ] New Relic [ ] Dynatrace [ ] Other: ________
- [ ] Metrics to track:
  - [ ] CPU usage
  - [ ] Memory usage
  - [ ] Database query time
  - [ ] API response time
  - [ ] Frontend performance

**Uptime Monitoring**:
- [ ] Service: Uptime Robot [ ] Pingdom [ ] Other: ________
- [ ] Check frequency: ________
- [ ] Alert on: [ ] Downtime [ ] High latency [ ] Other: ________

---

## 18. DEPLOYMENT CHECKLIST

**Before Launch**:
- [ ] All features implemented
- [ ] All tests passing
- [ ] Code review completed
- [ ] Security review completed
- [ ] Performance testing done
- [ ] Load testing done
- [ ] Accessibility audit done
- [ ] Documentation complete
- [ ] Staging environment tested
- [ ] Database migrations tested
- [ ] Backup & recovery tested
- [ ] Monitoring configured
- [ ] Alerting configured
- [ ] Rollback plan defined

---

## 19. CUSTOMIZATION NOTES

**Specific Requirements from Design Doc**:
(Copy relevant sections from your NetaWin_HLD_v2.docx)

**Specific Requirements from API Doc**:
(Copy any special API requirements or business logic)

**Other Important Notes**:
(Any specific constraints, preferences, or requirements)

---

## 20. REQUIREMENTS COMPLETION CHECKLIST

### High Priority Features (Must Have)
- [ ] Feature: __________________ (Status: __________)
- [ ] Feature: __________________ (Status: __________)
- [ ] Feature: __________________ (Status: __________)

### Medium Priority Features (Should Have)
- [ ] Feature: __________________ (Status: __________)
- [ ] Feature: __________________ (Status: __________)

### Low Priority Features (Nice to Have)
- [ ] Feature: __________________ (Status: __________)
- [ ] Feature: __________________ (Status: __________)

---

## Document References

- **Requirements Document**: [Link or filename]
- **Design Document**: NetaWin_HLD_v2.docx, NETAWI~3.docx
- **API Documentation**: [Link or filename]
- **Database Schema**: [Link or filename]
- **Figma/Design File**: [Link]
- **Other Documents**: [Links]

---

## Completion Status

**Overall Progress**: _____% (0-100%)

- [ ] Technology Stack Decided
- [ ] Entities & Data Models Defined
- [ ] User Roles & Permissions Defined
- [ ] API Endpoints Documented
- [ ] Features Specified
- [ ] Frontend Pages Planned
- [ ] Requirements Organized
- [ ] Ready to start development prompts

**Date Completed**: __________________
**Last Updated**: __________________
