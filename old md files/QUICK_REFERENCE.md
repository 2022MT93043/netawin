# NetaWin - Quick Prompt Reference Card

**Print this page or keep it open while developing!**

---

## 📋 Phase 0: Project Setup & Infrastructure

### Prompt 0.1: Backend Project Initialization
**When**: Start of project
**Duration**: 30-60 mins
**Output**: Backend folder structure, package.json, configuration files
**Key Customizations**: Framework, language, database, features list, folder structure
**Validation**: Backend runs, hot reload works, no build errors

### Prompt 0.2: Frontend Project Initialization
**When**: Start of project (can be parallel with 0.1)
**Duration**: 30-60 mins
**Output**: Frontend folder structure, package.json, configuration files
**Key Customizations**: Framework, build tool, language, styling, state management
**Validation**: Frontend runs, hot reload works, no build errors

---

## 🔌 Phase 1: API Design & Documentation

### Prompt 1.1: Complete API Specification
**When**: After requirements are finalized
**Duration**: 1-2 hours
**Output**: Full API documentation with all endpoints
**Key Customizations**: Your specific endpoints, request/response schemas, error codes
**Validation**: All endpoints documented, examples provided, clear and comprehensive

### Prompt 1.2: API Data Models & Schemas
**When**: After requirements are finalized
**Duration**: 1 hour
**Output**: Data models for all entities with validations
**Key Customizations**: All entity names, fields, relationships, validations
**Validation**: All entities covered, relationships clear, examples provided

---

## 🔧 Phase 2: Backend Development

### Prompt 2.1: Database Schema & Models
**When**: Early in backend development
**Duration**: 2-3 hours
**Output**: Database schema, migrations, seed data
**Key Customizations**: Your entities, fields, relationships, validation rules
**Validation**: Schema created, migrations work, can insert seed data

### Prompt 2.2: Authentication & Authorization System
**When**: Foundation phase of backend
**Duration**: 2-3 hours
**Output**: Complete auth system with middleware and services
**Key Customizations**: Token type (JWT), expiration, roles, permissions
**Validation**: Register works, login returns token, protected routes blocked

### Prompt 2.3: Core Business Logic Implementation
**When**: Main backend implementation
**Duration**: 5-8 hours
**Output**: All CRUD endpoints and business logic
**Key Customizations**: Your features, endpoints, business rules, validations
**Validation**: All endpoints work via Postman, data persists, validations work

### Prompt 2.4: Advanced Features
**When**: After core features complete
**Duration**: 3-5 hours
**Output**: Caching, background jobs, file uploads, search, etc.
**Key Customizations**: Features you need, caching strategy, job queue setup
**Validation**: Advanced features work, no performance issues

### Prompt 2.5: Testing & Quality Assurance
**When**: After implementation complete
**Duration**: 3-5 hours
**Output**: Unit tests, integration tests, test setup
**Key Customizations**: Entities to test, critical paths, coverage target (80%+)
**Validation**: Tests pass, coverage > 80%, no failing tests

---

## 🎨 Phase 3: Frontend Development

### Prompt 3.1: Pages & Layout Structure
**When**: Start of frontend development
**Duration**: 3-4 hours
**Output**: All pages with layouts and navigation
**Key Customizations**: Your pages list, layout structure, routing
**Validation**: All pages render, navigation works, responsive on mobile

### Prompt 3.2: Reusable Components
**When**: After pages structure decided
**Duration**: 4-6 hours
**Output**: Button, Form, Modal, Card, Table, etc. components
**Key Customizations**: Your component list, variants, TypeScript types
**Validation**: Components render, props work, styling correct, tests pass

### Prompt 3.3: State Management Setup
**When**: Foundation phase of frontend
**Duration**: 2-3 hours
**Output**: Redux/Zustand store structure with slices and actions
**Key Customizations**: Your features, store structure, API integration
**Validation**: State updates correctly, DevTools work, no memory leaks

### Prompt 3.4: API Integration & Services
**When**: Early-mid frontend development
**Duration**: 2-3 hours
**Output**: API service layer with all endpoints
**Key Customizations**: Your API endpoints, error handling, interceptors
**Validation**: API calls work, errors handled, tokens refresh, retries work

### Prompt 3.5: Forms & Validation
**When**: Feature development phase
**Duration**: 3-4 hours
**Output**: All forms with validation and error handling
**Key Customizations**: Your forms, fields, validation rules
**Validation**: Forms validate, submit works, errors display, accessibility good

### Prompt 3.6: Authentication UI & Flow
**When**: Early-mid frontend development
**Duration**: 2-3 hours
**Output**: Login, register, password reset pages and flows
**Key Customizations**: Your auth features, user roles, remember me logic
**Validation**: Auth flows work end-to-end, tokens persist, logout works

### Prompt 3.7: Testing & Storybook
**When**: After components created
**Duration**: 2-3 hours
**Output**: Component tests and Storybook stories
**Key Customizations**: Components to test, test scenarios, Storybook setup
**Validation**: Tests pass, Storybook runs, stories interactive

---

## 🔗 Phase 4: Integration & Deployment

### Prompt 4.1: Frontend-Backend Integration
**When**: When both backend and frontend mostly done
**Duration**: 2-3 hours
**Output**: Connected frontend and backend
**Key Customizations**: API URLs, error handling, loading states
**Validation**: End-to-end workflows work, no CORS issues, data flows correctly

### Prompt 4.2: Environment Configuration
**When**: Before deployment
**Duration**: 1-2 hours
**Output**: .env files for dev/staging/prod
**Key Customizations**: Your URLs, API endpoints, feature flags
**Validation**: Different environments load correct config, no secrets in code

### Prompt 4.3: Documentation
**When**: When features stable
**Duration**: 2-3 hours
**Output**: README, API docs, architecture docs, setup guides
**Key Customizations**: Your project details, deployment steps, troubleshooting
**Validation**: Documentation complete, setup instructions work, clear

### Prompt 4.4: Docker & Containerization
**When**: Before deployment
**Duration**: 2-3 hours
**Output**: Dockerfile, docker-compose files
**Key Customizations**: Your services, ports, environment variables
**Validation**: Containers build, docker-compose up works, services communicate

### Prompt 4.5: CI/CD Pipeline
**When**: Before production release
**Duration**: 2-3 hours
**Output**: GitHub Actions/Jenkins/GitLab CI configuration
**Key Customizations**: Your tests, build steps, deployment process
**Validation**: Pipeline runs on push, tests execute, builds successful

### Prompt 4.6: Monitoring & Logging
**When**: Before production
**Duration**: 1-2 hours
**Output**: Logging setup, error tracking, monitoring configuration
**Key Customizations**: Your tools (Sentry, DataDog), metrics, alerts
**Validation**: Logs visible, errors tracked, metrics dashboard works

---

## ✨ Phase 5: Review & Polish

### Prompt 5.1: Code Quality & Standards
**When**: After implementation
**Duration**: 1-2 hours
**Output**: Formatted code, type safety, no warnings
**Key Customizations**: Linting rules, formatting preferences
**Validation**: No lint errors, strict TS mode passes, clean codebase

### Prompt 5.2: Security Review
**When**: Before deployment
**Duration**: 1-2 hours
**Output**: Security hardened code, safe dependencies
**Key Customizations**: Your security requirements, compliance needs
**Validation**: Security audit passed, no vulnerabilities, headers configured

### Prompt 5.3: Performance Optimization
**When**: Before deployment
**Duration**: 1-2 hours
**Output**: Optimized queries, bundle size reduced, caching improved
**Key Customizations**: Your performance targets, optimization strategies
**Validation**: Lighthouse > 90, API response times good, bundle size reduced

### Prompt 5.4: User Experience & Testing
**When**: Final phase
**Duration**: 2-3 hours
**Output**: Better UX, accessibility compliance, comprehensive testing
**Key Customizations**: Your UX improvements, accessibility standards
**Validation**: No accessibility issues, all tests pass, user flows smooth

---

## 🚀 Phase 6: Delivery & Handover

### Prompt 6.1: Pre-Launch Checklist
**When**: Before production deployment
**Duration**: 1 hour
**Output**: Comprehensive pre-launch checklist
**Deliverable**: All items ✅ before launch
**Validation**: Every checklist item completed and verified

### Prompt 6.2: Deployment & Production Setup
**When**: Deployment time
**Duration**: 2-3 hours
**Output**: Deployed application with monitoring
**Key Customizations**: Your hosting platform, domain, SSL setup
**Validation**: Application accessible, monitoring working, logs flowing

### Prompt 6.3: Knowledge Transfer & Documentation
**When**: Final handover
**Duration**: 1-2 hours
**Output**: Training materials, handover documentation
**Key Customizations**: Your team, specific workflows, maintenance tasks
**Validation**: Team trained, documentation complete, support ready

---

## 🎯 Quick Prompt Selection Guide

### "I need to..."

| Task | Use Prompt |
|------|-----------|
| Start the project | 0.1, 0.2 |
| Document my API | 1.1, 1.2 |
| Create database | 2.1 |
| Add authentication | 2.2 |
| Implement features | 2.3 |
| Add caching/jobs | 2.4 |
| Test backend | 2.5 |
| Build pages | 3.1 |
| Create components | 3.2 |
| Setup state | 3.3 |
| Connect to API | 3.4 |
| Build forms | 3.5 |
| Add login/register | 3.6 |
| Test frontend | 3.7 |
| Connect frontend & backend | 4.1 |
| Setup environments | 4.2 |
| Write documentation | 4.3 |
| Containerize | 4.4 |
| Setup CI/CD | 4.5 |
| Add monitoring | 4.6 |
| Improve code quality | 5.1 |
| Secure the app | 5.2 |
| Optimize performance | 5.3 |
| Improve UX | 5.4 |
| Check before launch | 6.1 |
| Deploy to production | 6.2 |
| Train the team | 6.3 |

---

## ⏱️ Time Estimates at a Glance

| Phase | Duration | Prompts |
|-------|----------|---------|
| Phase 0 | 2-3 hrs | 0.1, 0.2 |
| Phase 1 | 3-4 hrs | 1.1, 1.2 |
| Phase 2 | 10-15 hrs | 2.1-2.5 |
| Phase 3 | 10-15 hrs | 3.1-3.7 |
| Phase 4 | 8-10 hrs | 4.1-4.6 |
| Phase 5 | 4-6 hrs | 5.1-5.4 |
| Phase 6 | 2-4 hrs | 6.1-6.3 |
| **Total** | **40-50 hrs** | **All 21** |

---

## ✅ Phase Completion Checklist

### Phase 0 Complete When:
- [ ] Backend repo initialized and running
- [ ] Frontend repo initialized and running
- [ ] Dependencies installed
- [ ] Hot reload working
- [ ] No build errors

### Phase 1 Complete When:
- [ ] API documentation comprehensive
- [ ] All endpoints documented
- [ ] Request/response schemas defined
- [ ] Data models finalized
- [ ] Clear error handling documented

### Phase 2 Complete When:
- [ ] Database schema created
- [ ] Auth working (register, login, logout)
- [ ] All endpoints functional
- [ ] Business logic implemented
- [ ] Tests passing (80%+ coverage)
- [ ] No critical bugs

### Phase 3 Complete When:
- [ ] All pages created
- [ ] Components working
- [ ] State management functional
- [ ] API integration done
- [ ] Forms validating
- [ ] Auth UI working
- [ ] Tests passing

### Phase 4 Complete When:
- [ ] Frontend-backend integrated
- [ ] Environment configs done
- [ ] Docker working
- [ ] CI/CD pipeline setup
- [ ] Monitoring configured
- [ ] Documentation complete

### Phase 5 Complete When:
- [ ] No code quality issues
- [ ] Security review passed
- [ ] Performance optimized
- [ ] UX improved
- [ ] Accessibility compliant

### Phase 6 Complete When:
- [ ] Pre-launch checklist done
- [ ] Deployed to production
- [ ] Monitoring active
- [ ] Team trained
- [ ] Documentation handed over

---

## 🔍 Common Customization Checklist

Before using ANY prompt, customize these:

**For all prompts**:
- [ ] Replace project names (nw-backend, nw-frontend)
- [ ] Replace entity names (your actual entities)
- [ ] Replace feature names (your actual features)
- [ ] Replace technology choices (your stack)

**For backend prompts**:
- [ ] List your entities/models
- [ ] List your endpoints
- [ ] Specify auth mechanism (JWT, OAuth, etc.)
- [ ] List your business rules
- [ ] List validation rules

**For frontend prompts**:
- [ ] List your pages
- [ ] List your components
- [ ] Specify styling approach
- [ ] List your API endpoints
- [ ] Specify state management approach

**For infrastructure prompts**:
- [ ] Specify your hosting provider (AWS, GCP, etc.)
- [ ] Specify your database provider (Atlas, RDS, etc.)
- [ ] Specify your CI/CD tool (GitHub Actions, etc.)
- [ ] Specify your monitoring tools (Sentry, DataDog, etc.)
- [ ] Specify your domains and SSL requirements

---

## 💡 Pro Tips

### 🎨 Design Principle:
**Never use standard dark-mode or generic gray-900 backgrounds**
- Create custom branded color schemes
- Use your primary/secondary/accent colors from REQUIREMENTS_TEMPLATE.md
- Unique visual identity instead of generic UI
- Apply consistently across all components

1. **Start with clear requirements** - Use REQUIREMENTS_TEMPLATE.md first
2. **Don't skip Phase 1** - Good API design saves hours later
3. **Test after each prompt** - Don't accumulate bugs
4. **Keep prompts focused** - One major feature per prompt
5. **Iterate with AI** - Ask for improvements and revisions
6. **Version control everything** - Commit after each phase
7. **Document as you go** - Use Prompt 4.3 throughout
8. **Test infrastructure early** - Use Docker/CI-CD before features are done
9. **Security from day 1** - Don't add security later
10. **Involve your team** - Discuss approach before starting

---

## 🆘 When Stuck

| Problem | Solution |
|---------|----------|
| Unsure where to start | Begin with Phase 0 (Setup) |
| Generated code incomplete | Review customization, ask for revisions |
| API mismatch | Use Prompt 1.1 to define API first |
| Performance issues | Use Prompt 5.3 for optimization |
| Security concerns | Use Prompt 5.2 for security review |
| Tests failing | Use Prompt 2.5 or 3.7 for test help |
| Deployment issues | Use Prompt 4.2 for environment config |
| Missing documentation | Use Prompt 4.3 for comprehensive docs |
| Team confusion | Use Prompt 6.3 for knowledge transfer |

---

## 📚 Supporting Documents

**Keep these files open while developing**:
1. **DEVELOPMENT_PROMPTS.md** - Full prompt library
2. **REQUIREMENTS_TEMPLATE.md** - Your filled requirements
3. **PROMPT_USAGE_GUIDE.md** - Detailed usage instructions
4. This file - Quick reference

---

## 🎬 Start Here

1. **Right now**: Review REQUIREMENTS_TEMPLATE.md
2. **Next**: Fill out REQUIREMENTS_TEMPLATE.md with your docs
3. **Then**: Choose Phase 0 prompts and customize
4. **Finally**: Follow the execution plan phase by phase

---

**You've got this! 🚀**

**Questions? Refer to PROMPT_USAGE_GUIDE.md**
