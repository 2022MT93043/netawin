# NetaWin - Prompt Usage Guide

## Quick Start

This guide explains how to use the development prompts to generate your complete full-stack application without missing any requirements.

---

## Step 1: Prepare Your Requirements (30-60 mins)

### What You Need:
1. **NetaWin_HLD_v2.docx** - High Level Design document
2. **API Documentation** - All endpoint specifications
3. **Requirements Document** - Feature list and business rules

### Action Items:
1. Open [REQUIREMENTS_TEMPLATE.md](REQUIREMENTS_TEMPLATE.md)
2. Fill in all sections based on your documentation
3. Pay special attention to:
   - Technology stack decisions
   - All entities and their fields
   - User roles and permissions matrix
   - Complete list of features
   - API endpoint specifications
   - Frontend pages/screens needed

**Expected Output**: A complete REQUIREMENTS_TEMPLATE.md filled with your specific details

---

## Step 2: Choose Your Development Approach

### Option A: Sequential Development (Recommended for first-time developers)
- Complete one phase at a time
- Test each phase before moving to the next
- Easier to debug issues as they arise

### Option B: Parallel Development (Faster for experienced teams)
- Work on backend and frontend simultaneously
- Good if you have multiple developers
- Requires good communication on API contracts

### Option C: Hybrid Approach (Balanced)
- Design API specs first (Phase 1)
- Then work on backend and frontend in parallel
- Integrate after 50% completion

**Recommendation**: Start with Option A, switch to Option C once comfortable

---

## Step 3: Customize Prompts with Your Details

Before using any prompt from [DEVELOPMENT_PROMPTS.md](DEVELOPMENT_PROMPTS.md):

1. **Replace all placeholders** in [square brackets]
   - Example: `[Express.js/Node.js/FastAPI/Django - choose based on your requirements]`
   - Should become: `Express.js with Node.js and TypeScript`

2. **Replace [list...] sections** with your specific entities/features
   - Example: `[List all entities from your requirements]`
   - Should become: `User, Product, Order, Payment, Review`

3. **Add specifics from REQUIREMENTS_TEMPLATE.md**
   - Field names, validations, business rules
   - Endpoint details with actual paths
   - Feature-specific requirements

4. **Keep the structure** but make it contextual to your project

---

## Step 4: Using the Prompts with AI

### 4.1 General Guidelines

**Keep prompts focused**:
- One major feature per prompt
- Don't mix unrelated concepts
- Ask for file structure separately from implementation

**Provide context**:
- Reference your requirements in the prompt
- Give examples of expected output
- Mention any constraints

**Be specific**:
- Use exact field names from your requirements
- Specify exact endpoint paths
- Include validation rules
- Mention business logic details

**Review & iterate**:
- Review AI output carefully
- Ask for revisions if it doesn't match requirements
- Test generated code
- Provide feedback for improvements

### 4.2 Example Workflow

#### Using Prompt 0.1: Backend Project Initialization

Original prompt (generic):
```
Create a complete backend project structure for "nw-backend" with the following specifications:
- Framework: [Express.js/Node.js/FastAPI/Django - choose based on your requirements]
- Language: [TypeScript/Python/JavaScript - specify]
...
```

Customized prompt (specific):
```
Create a complete backend project structure for "nw-backend" with the following specifications:
- Framework: Express.js with Node.js
- Language: TypeScript
- Database: MongoDB with Mongoose
- Key entities: User, Product, Order, Payment, Review (from our schema)
- Auth: JWT-based with refresh tokens, expires in 24 hours
- Key Features:
  * User authentication and authorization with role-based access (admin, seller, buyer)
  * Product CRUD operations with search and filtering
  * Order management with status tracking
  * Payment processing integration
  * Review and rating system
  * Bulk operations for inventory management

Include all the folder structure mentioned plus:
  * src/constants/ for enums and role definitions
  * src/validators/ for centralized validation schemas
  * src/decorators/ for custom decorators
...
```

---

## Step 5: Execution Plan

### Phase 0: Setup (2-3 hours)
**Prompts**: 0.1 (Backend), 0.2 (Frontend)
**Deliverables**: 
- Backend project structure created
- Frontend project structure created
- Dependencies installed
- Development environment working

**Validation**:
- Can start dev servers
- Hot reload working
- No build errors

---

### Phase 1: API Design (3-4 hours)
**Prompts**: 1.1 (Complete API Spec), 1.2 (Data Models & Schemas)
**Deliverables**:
- Complete API documentation
- All data models defined
- Validation schemas
- Example requests/responses

**Validation**:
- API doc is comprehensive
- All endpoints documented
- Clear error handling
- Easy to hand off to team

---

### Phase 2: Backend Development (10-15 hours)
**Prompts**: 2.1 → 2.5 (Database, Auth, Business Logic, Advanced Features, Testing)
**Deliverables**:
- Complete backend API
- All endpoints functional
- Database schema implemented
- Authentication working
- Comprehensive tests

**Validation**:
- All endpoints tested with Postman/Insomnia
- Database operations working
- Auth flows tested
- Tests passing with 80%+ coverage
- No console errors

**Checkpoint**: Deploy to staging and test all endpoints

---

### Phase 3: Frontend Development (10-15 hours)
**Prompts**: 3.1 → 3.7 (Pages, Components, State Mgmt, API Integration, Forms, Auth UI, Testing)
**Deliverables**:
- All pages implemented
- All components created
- State management working
- API integration complete
- All forms working
- Tests passing

**Validation**:
- All pages render correctly
- Forms validate and submit
- State updates properly
- API calls working
- Tests passing
- No console errors
- Mobile responsive

**Checkpoint**: Test all user workflows end-to-end

---

### Phase 4: Integration & Deployment (8-10 hours)
**Prompts**: 4.1 → 4.6 (Integration, Environment, Docs, Docker, CI/CD, Monitoring)
**Deliverables**:
- Frontend-backend integration complete
- Environment configs for dev/staging/prod
- Docker setup working
- CI/CD pipeline configured
- Monitoring and logging active
- Complete documentation

**Validation**:
- Full end-to-end workflows work
- Different environments work correctly
- Docker containers build and run
- CI/CD tests pass on each commit
- Logs and monitoring visible

---

### Phase 5: Review & Polish (4-6 hours)
**Prompts**: 5.1 → 5.4 (Code Quality, Security, Performance, UX)
**Deliverables**:
- Code review comments addressed
- Security hardened
- Performance optimized
- User experience improved
- Accessibility compliance

**Validation**:
- No code quality issues
- Lighthouse score > 90
- Security audit passed
- Performance targets met
- WCAG 2.1 AA compliance

---

### Phase 6: Delivery & Handover (2-4 hours)
**Prompts**: 6.1 → 6.3 (Pre-launch, Production Deployment, Knowledge Transfer)
**Deliverables**:
- Pre-launch checklist completed
- Production deployment successful
- Monitoring active
- Documentation complete
- Team trained

---

## Step 6: Prompt-by-Prompt Execution

### For Each Prompt:

1. **Copy the prompt** from DEVELOPMENT_PROMPTS.md
2. **Customize with your details** from REQUIREMENTS_TEMPLATE.md
3. **Add specific instructions**:
   - "Use TypeScript with strict mode"
   - "Follow this specific naming convention..."
   - "Use this exact folder structure..."
4. **Provide examples** if the output isn't clear
5. **Ask for files to be created** separately if needed
6. **Request follow-ups** for:
   - Code reviews
   - Additional features
   - Bug fixes
   - Tests

### Example Prompt Customization

Customize Prompt 1.1:
```
Using the API specification below, create complete endpoint documentation:

BASE URL: /api/v1

Entities from requirements:
1. User (fields: id, email, password, name, role, createdAt, updatedAt)
2. Product (fields: id, name, description, price, inventory, sellerId, createdAt, updatedAt)
3. Order (fields: id, userId, items[], totalPrice, status, createdAt, updatedAt)

[Include actual endpoint specifications from your API doc]

Format response as:
- Grouped by resource/module
- Include all HTTP methods
- Include request body schemas
- Include response schemas
- Include error responses
- Include curl examples
```

---

## Step 7: Testing Strategy

### Unit Tests
Run these prompts for testing:
- **Prompt 2.5** for backend tests
- **Prompt 3.7** for frontend tests

**Target**: 80%+ coverage

### Integration Tests
- Test API with actual database
- Test frontend with actual API
- Test authentication flows
- Test complete workflows

### E2E Tests
- User registration → Login → Create/Edit/Delete operations
- All user role scenarios
- Error scenarios
- Mobile testing

---

## Step 8: Quality Checkpoints

### Before Phase 3 (Before starting frontend):
- [ ] Backend running successfully
- [ ] All API endpoints documented
- [ ] All endpoints tested manually
- [ ] Database operations working
- [ ] Authentication working
- [ ] Tests passing

### Before Phase 4 (Before deployment):
- [ ] All features implemented
- [ ] All tests passing
- [ ] Code review done
- [ ] No critical bugs
- [ ] Performance acceptable
- [ ] Security review done

### Before Launch:
- [ ] All checklist items from Prompt 6.1 done
- [ ] Staging environment tested
- [ ] Monitoring configured
- [ ] Backup plan ready
- [ ] Team trained

---

## Best Practices

### 1. Version Control
```bash
# Initialize git early
git init
git add .
git commit -m "Initial project setup"

# Create branches for each phase
git checkout -b phase/backend-api
git checkout -b phase/frontend-ui
git checkout -b phase/integration
```

### 2. 🎨 Design Consistency
**CRITICAL**: Never use standard dark-mode or generic gray-900 backgrounds
- Define custom colors in REQUIREMENTS_TEMPLATE.md section 14
- Use branded colors in all frontend components
- Tell AI about this constraint in every frontend prompt
- Verify components use YOUR colors, not defaults

**Tell AI in frontend prompts**:
```
Design Constraint: Never use standard dark-mode or generic gray-900 backgrounds.
Use these custom branded colors:
- Primary: [from REQUIREMENTS_TEMPLATE.md]
- Secondary: [from REQUIREMENTS_TEMPLATE.md]
- Background: [your custom color, NOT generic gray]
```

### 3. Documentation
- Keep documentation updated as you build
- Use Prompt 4.3 to create comprehensive docs
- Document decisions and trade-offs
- Maintain API documentation with code changes

### 3. Communication with AI
- Be specific about requirements
- Provide examples when needed
- Ask for code explanations
- Request security/performance considerations

### 4. Incremental Development
- Don't try to implement everything at once
- Test each feature as completed
- Get feedback early
- Refactor as you learn

### 5. File Organization
```
netawin/
├── nw-backend/
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── nw-frontend/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   └── package.json
├── documentation/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── DEVELOPMENT_PROMPTS.md
├── REQUIREMENTS_TEMPLATE.md
└── README.md
```

---

## Common Issues & Solutions

### Issue 1: Generated code doesn't match requirements
**Solution**: 
- Review the customization - did you include all details?
- Ask for revisions with specific corrections
- Provide examples of expected output

### Issue 2: Missing features in generated code
**Solution**:
- Check if you customized the prompt with all features
- Use follow-up prompts for missing features
- Ask specifically for the missing functionality

### Issue 3: API mismatch between backend and frontend
**Solution**:
- Use Prompt 1.1 to document API first
- Share API documentation with both teams
- Create contract tests
- Use Prompt 4.1 for integration

### Issue 4: Performance issues later
**Solution**:
- Address performance in Phase 5 (Prompt 5.3)
- Include performance requirements in initial prompts
- Test with realistic data volumes early

### Issue 5: Security vulnerabilities
**Solution**:
- Use Prompt 5.2 for security review
- Include security requirements in Phase 2
- Run dependency vulnerability checks
- Consider security audit

---

## Timeline Estimates

### Estimated Development Timeline

**Total Time**: 40-50 hours of AI-assisted development

| Phase | Duration | Notes |
|-------|----------|-------|
| Step 1: Prepare Requirements | 1 hr | One-time investment |
| Phase 0: Setup | 2-3 hrs | Parallel both projects |
| Phase 1: API Design | 3-4 hrs | Critical - get this right |
| Phase 2: Backend | 10-15 hrs | Test thoroughly |
| Phase 3: Frontend | 10-15 hrs | Use backend from Phase 2 |
| Phase 4: Integration | 8-10 hrs | Deploy and monitor |
| Phase 5: Polish | 4-6 hrs | Quality improvements |
| Phase 6: Handover | 2-4 hrs | Documentation & training |
| **Total** | **40-50 hrs** | Can be parallel |

**Actual time will depend on**:
- Complexity of features
- Team experience level
- AI output quality (affects revision cycles)
- Testing thoroughness

---

## Success Criteria

### Project Complete When:
✅ All requirements implemented
✅ All features tested
✅ Code quality high (linting, formatting)
✅ Security reviewed and hardened
✅ Performance optimized
✅ Documentation complete
✅ Tests passing (80%+ coverage)
✅ Deployed to production
✅ Monitoring active
✅ Team trained

---

## Next Steps

1. **Open** REQUIREMENTS_TEMPLATE.md
2. **Fill it out** completely from your documentation
3. **Choose** your development approach (Sequential/Parallel/Hybrid)
4. **Start** with prompts from Phase 0 (Setup)
5. **Follow** the execution plan phase by phase
6. **Track** progress and mark completion

---

## Quick Reference

| Need | Prompt |
|------|--------|
| Backend setup | 0.1 |
| Frontend setup | 0.2 |
| API documentation | 1.1 |
| Database schema | 2.1 |
| Authentication | 2.2 |
| Business logic | 2.3 |
| Frontend pages | 3.1 |
| Components | 3.2 |
| State management | 3.3 |
| API services | 3.4 |
| Forms | 3.5 |
| Testing | 2.5, 3.7 |
| Docker | 4.4 |
| CI/CD | 4.5 |
| Security review | 5.2 |
| Documentation | 4.3, 6.3 |

---

## Support & Troubleshooting

### If prompts generate incomplete code:
- Provide more specific requirements in next prompt
- Ask for code review and improvements
- Request test files and examples
- Ask about edge cases and error handling

### If you're stuck:
- Review the generated code carefully
- Compare with the requirements
- Ask for clarification on approach
- Request debugging help

### If timeline slips:
- Prioritize must-have features
- Defer nice-to-have features
- Focus on core functionality first
- Add optimizations later

---

**Last Updated**: May 24, 2026
**Status**: Ready to use
