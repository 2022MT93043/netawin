# NetaWin - Example Prompts with Document References

**How to use this file**: These are copy-paste ready examples showing HOW to reference your documentation files in prompts. Customize the bracket sections with your actual details.

---

## Example 1: Step 1 - Ask AI to Understand Requirements

### The Prompt (Copy-Paste Ready):

```
I'm building a full-stack application called "NetaWin" with these components:
- Backend: nw-backend (Express.js with Node.js and TypeScript)
- Frontend: nw-frontend (React 18 with TypeScript and Vite)

I have the following documentation files in my workspace at:
c:\Users\kanch\vscode-workspace\netawin\

1. **NetaWin_HLD_v2.docx** - This contains the high-level design, architecture, and feature specifications
2. **NETAWI~3.docx** - This contains detailed requirements and business rules
3. **REQUIREMENTS_TEMPLATE.md** - This is a filled template I completed with all specific project details

Please read all three documents carefully, then provide:

1. **Project Summary**: 
   - What is the application for?
   - Who are the users?
   - What are the key features?

2. **Technology Stack Confirmation**:
   - Backend: Framework, language, database
   - Frontend: Framework, build tool, styling, state management

3. **Entities List**:
   - All resources/entities with brief description
   - Key relationships between entities

4. **Feature Breakdown**:
   - List all features (prioritized as must-have, should-have, nice-to-have)
   - Brief description of each feature

5. **User Roles & Permissions**:
   - What user roles exist?
   - What can each role do?

6. **Key API Endpoints** (high-level):
   - What are the main endpoint patterns?
   - Authentication approach?

7. **Questions for Clarification**:
   - Anything unclear in the documents?
   - Any assumptions you're making?

After you provide this summary, I'll confirm it's correct and we'll proceed with building.

---

**Files to read**: NetaWin_HLD_v2.docx, NETAWI~3.docx, REQUIREMENTS_TEMPLATE.md
```

### What happens next:
- AI reads documents and summarizes everything
- You review and confirm it's correct
- You proceed to Step 2 with confidence

---

## Example 2: Step 2 - Backend Setup with Document Reference

### The Prompt (Copy-Paste Ready):

```
🎨 DESIGN CONSTRAINT (Before we start): Never use standard dark-mode or generic gray-900 backgrounds.
Use custom branded colors instead. Keep this in mind for ALL frontend styling.

Based on the NetaWin documentation you just reviewed (NetaWin_HLD_v2.docx, NETAWI~3.docx, REQUIREMENTS_TEMPLATE.md), 
let's start PHASE 0 - Backend Project Setup.

Please implement Prompt 0.1: Backend Project Initialization

Create a complete backend project structure for "nw-backend" with these specifications from our requirements:

**Stack**:
- Framework: Express.js with Node.js
- Language: TypeScript (strict mode)
- Database: MongoDB with Mongoose ODM
- Package Manager: npm

**Entities to support** (from the requirements):
- [Copy from REQUIREMENTS_TEMPLATE.md section "3. Entities & Data Models"]
- Example: User, Product, Order, Payment, Review

**Authentication requirements** (from requirements):
- JWT-based token authentication
- Token expiration: [from your REQUIREMENTS_TEMPLATE.md]
- User roles: [list from your REQUIREMENTS_TEMPLATE.md]

**Key features to structure for** (from requirements):
- [List 3-5 major features from your REQUIREMENTS_TEMPLATE.md]

**Create these files and folders**:
1. Complete project structure with:
   - src/routes/
   - src/controllers/
   - src/models/
   - src/middleware/
   - src/services/
   - src/config/
   - tests/

2. package.json with:
   - All necessary dependencies for backend
   - Scripts for dev, build, test, start

3. tsconfig.json (strict mode enabled)

4. .gitignore (Node.js template)

5. .env.example file with all required environment variables

6. README.md with:
   - Setup instructions
   - How to run development server
   - How to run tests
   - Project structure explanation

**Do NOT implement features yet** - just create the structure and configuration files.

Provide all files as code blocks I can copy into my nw-backend folder.
```

### What to do:
- Copy each file AI generates
- Paste into nw-backend folder
- Run `npm install`
- Run `npm run dev` to verify no errors

---

## Example 3: Step 4 - API Design with Document Reference

### The Prompt (Copy-Paste Ready):

```
Now let's design the complete API specification using PHASE 1 - Prompt 1.1.

Reference documents:
- REQUIREMENTS_TEMPLATE.md (API endpoints section)
- NETAWI~3.docx (for endpoint details and business rules)
- NetaWin_HLD_v2.docx (for architecture context)

Based on these documents, create comprehensive API documentation with:

**Base URL**: /api/v1

**Authentication**: JWT Bearer Token in Authorization header

**Response Format**: All responses as JSON

**Pagination**: 
- Parameter: page (default 1), limit (default 20)
- Response includes: data[], total, page, limit

**Entities and Endpoints** (from REQUIREMENTS_TEMPLATE.md):

For each entity:
- [Entity 1]: [List endpoints from REQUIREMENTS_TEMPLATE.md]
  - GET /api/v1/[entity] (list with pagination, filtering, sorting)
  - GET /api/v1/[entity]/:id (detail)
  - POST /api/v1/[entity] (create)
  - PUT /api/v1/[entity]/:id (update)
  - DELETE /api/v1/[entity]/:id (delete)

- [Entity 2]: [List endpoints]
- [Entity 3]: [List endpoints]
[... repeat for all entities]

**For each endpoint document**:
1. HTTP Method
2. Path
3. Authentication required (yes/no/optional)
4. Request body schema (if applicable)
5. Query parameters (if applicable)
6. Response schema (success case)
7. Error responses (400, 401, 403, 404, 500, etc)
8. Status codes
9. Example request
10. Example response
11. Business rules/validation rules (from requirements)

**Business Rules to include** (from REQUIREMENTS_TEMPLATE.md):
- [Business rule 1]
- [Business rule 2]
[... copy from your filled REQUIREMENTS_TEMPLATE.md]

**Validation rules to include** (from DATA_MODELS.md section):
- [Validation rule 1]
- [Validation rule 2]

Please format the output as a clear API documentation that I can save as documentation/API.md.
```

### What to do:
- Copy the generated documentation
- Save as documentation/API.md
- Review against your REQUIREMENTS_TEMPLATE.md
- Share this with frontend developers as contract

---

## Example 4: Step 6 - Database Schema with Document Reference

### The Prompt (Copy-Paste Ready):

```
Now let's implement the database schema using PHASE 2 - Prompt 2.1.

Reference documents:
- REQUIREMENTS_TEMPLATE.md section "3. Entities & Data Models" (for all entities)
- API.md we created (for endpoint context)
- NETAWI~3.docx (for business rules about each entity)

Based on these, create complete database schema:

Database: MongoDB with Mongoose

**Entities to create schemas for** (from REQUIREMENTS_TEMPLATE.md):
- [Entity 1]: [Paste entity details from your REQUIREMENTS_TEMPLATE.md section 3]
  Fields: [list each field with type, required, validations]
  
- [Entity 2]: [Paste entity details]
  Fields: [list each field with type, required, validations]

[Repeat for all entities]

**Relationships** (from REQUIREMENTS_TEMPLATE.md):
- [Entity A] has one-to-many with [Entity B]
- [Entity A] has many-to-many with [Entity C]
[... copy from your REQUIREMENTS_TEMPLATE.md]

**Validation Rules** (from your requirements):
- [Rule 1]
- [Rule 2]
[... copy from REQUIREMENTS_TEMPLATE.md]

For each entity create:
1. Mongoose schema file (src/models/[Entity].ts)
   - All fields from requirements
   - All validations from requirements
   - Timestamps (createdAt, updatedAt)
   - Indexes for performance
   - Virtual fields if needed

2. TypeScript type/interface file

3. Database connection file (src/config/database.ts)
   - MongoDB connection setup
   - Connection pooling
   - Error handling

4. All necessary utility files

**Create these files**:
- src/models/User.ts
- src/models/[Entity2].ts
- [... for all entities]
- src/config/database.ts
- src/utils/db.ts
- src/types/models.ts

Do NOT implement endpoints yet - just the database layer.
```

### What to do:
- Copy all model files into src/models/
- Copy config files into src/config/
- Update .env with MongoDB URI
- Run `npm install` if new packages added
- Run `npm run dev` to verify no errors

---

## Example 5: Step 8 - Business Logic with Document Reference

### The Prompt (Copy-Paste Ready):

```
Now let's implement business logic using PHASE 2 - Prompt 2.3.

Reference documents:
- API.md (for exact endpoint specifications)
- REQUIREMENTS_TEMPLATE.md (for business rules, validations, features)
- NETAWI~3.docx (for detailed feature descriptions)

Implement all CRUD endpoints for these features (from REQUIREMENTS_TEMPLATE.md):

Feature 1: [Feature Name]
- Description: [From REQUIREMENTS_TEMPLATE.md]
- Endpoints: [List from API.md]
- Business rules: [From REQUIREMENTS_TEMPLATE.md section 5]
- Validations: [From REQUIREMENTS_TEMPLATE.md]
- Error scenarios: [From REQUIREMENTS_TEMPLATE.md]

[Repeat for each feature]

For each feature implement:

1. **Controller** (src/controllers/[feature]Controller.ts):
   - GET /api/v1/[feature] - list with pagination/filtering
   - GET /api/v1/[feature]/:id - get detail
   - POST /api/v1/[feature] - create new
   - PUT /api/v1/[feature]/:id - update
   - DELETE /api/v1/[feature]/:id - delete
   - [Any custom endpoints from API.md]

2. **Service** (src/services/[feature]Service.ts):
   - Business logic for each operation
   - Validation logic from requirements
   - Error handling

3. **Routes** (src/routes/[feature]Routes.ts):
   - All endpoints with proper HTTP methods
   - Authentication middleware
   - Authorization middleware (based on user roles)

4. **Response Format** (consistent):
   ```json
   {
     "success": true/false,
     "data": {...} or [],
     "error": "error message if failed",
     "message": "success message"
   }
   ```

**Business Rules to implement** (copy from REQUIREMENTS_TEMPLATE.md):
- [Rule 1]
- [Rule 2]
- [Rule 3]

**Validation Rules to implement** (copy from REQUIREMENTS_TEMPLATE.md):
- [Validation 1]
- [Validation 2]

**Error Scenarios to handle** (copy from REQUIREMENTS_TEMPLATE.md):
- [Scenario 1]: Return [status code] with message
- [Scenario 2]: Return [status code] with message

Create all files and provide as code blocks.
```

### What to do:
- Copy all controller, service, route files
- Update main Express app to include routes
- Test each endpoint with Postman/Insomnia
- Verify validations work
- Verify error messages are clear

---

## Example 6: Step 13 - Frontend API Integration with Document Reference

### The Prompt (Copy-Paste Ready):

```
Now let's integrate frontend with API using PHASE 3 - Prompt 3.4.

Reference documents:
- API.md (the API we designed - all endpoints, request/response schemas)
- REQUIREMENTS_TEMPLATE.md section 6 (API endpoints)

Based on API.md, create API service layer:

**API Base Configuration** (src/services/api.ts):
- Base URL: [from your .env setup]
- Request interceptor: Add JWT token from localStorage
- Response interceptor: Handle errors globally
- Error handling: Convert errors to user-friendly messages
- Retry logic: Retry failed requests (optional)

**API Endpoints from API.md**:
[Copy your API endpoints structure]

For each endpoint create a service function:

Example - User Service (src/services/userService.ts):
- register(email, password, name): POST /api/v1/auth/register
- login(email, password): POST /api/v1/auth/login
- logout(): POST /api/v1/auth/logout
- getProfile(): GET /api/v1/users/profile
- updateProfile(data): PUT /api/v1/users/profile
- getAllUsers(page, limit, filters): GET /api/v1/users
- getUser(id): GET /api/v1/users/:id
- deleteUser(id): DELETE /api/v1/users/:id

[Do same for each feature's service]

**TypeScript Types** (src/types/api.ts):
- Response types for each endpoint (from API.md)
- Error response type
- Request types

**Environment Configuration**:
- .env.development: VITE_API_BASE_URL=http://localhost:3000/api/v1
- .env.production: VITE_API_BASE_URL=https://[your-production-domain]/api/v1

Create all service files organized as:
src/services/
  ├── api.ts (axios instance)
  ├── authService.ts
  ├── [feature]Service.ts
  └── ... (one for each feature)
```

### What to do:
- Copy service files into src/services/
- Update .env files
- Test API calls in browser Network tab
- Verify JWT tokens are sent with requests

---

## Example 7: Step 17 - Frontend-Backend Integration Test with Document Reference

### The Prompt (Copy-Paste Ready):

```
Now let's test end-to-end integration using PHASE 4 - Prompt 4.1.

Reference documents:
- API.md (for endpoint verification)
- REQUIREMENTS_TEMPLATE.md section 5 (for workflows to test)

Test these complete workflows (from REQUIREMENTS_TEMPLATE.md):

Workflow 1: [From REQUIREMENTS_TEMPLATE.md]
- Step 1: [action]
- Step 2: [action]
- Step 3: [action]
- Expected result: [outcome]

[List each workflow from your REQUIREMENTS_TEMPLATE.md]

For each workflow:
1. Manual test starting from frontend
2. Verify API calls go to backend (check Network tab)
3. Verify data saves to database
4. Verify frontend receives response
5. Verify user feedback (success/error messages)

Create a test checklist covering:
- User Registration → Login → Access protected features
- Create operation → Verify in database → Read in frontend
- Update operation → Verify changes saved
- Delete operation → Verify removed from DB and UI
- Error handling (invalid data, not found, unauthorized)
- All user role scenarios (if multiple roles)

Verify no:
- CORS errors
- API errors
- Database errors
- UI crashes
- Missing data
```

### What to do:
- Start both servers (backend on 3000, frontend on 5173)
- Follow each workflow manually
- Check browser console for errors
- Check Network tab for API calls
- Check backend logs for errors
- Fix any issues before proceeding

---

## Example 8: Step 22 - Security Review with Document Reference

### The Prompt (Copy-Paste Ready):

```
Now let's do a comprehensive security review using PHASE 5 - Prompt 5.2.

Reference documents:
- All backend code files (in nw-backend folder)
- All frontend code files (in nw-frontend folder)
- REQUIREMENTS_TEMPLATE.md section 12 (Security requirements)

Please review the entire codebase for security issues:

**Backend Security Review** (nw-backend):
- [ ] SQL/NoSQL injection prevention
- [ ] Input validation and sanitization
- [ ] Password hashing (bcrypt)
- [ ] JWT token security
- [ ] CORS configuration
- [ ] Rate limiting on auth endpoints
- [ ] Authorization checks on protected routes
- [ ] Error messages don't leak sensitive info
- [ ] Dependencies audit (npm audit)
- [ ] Secrets management (.env not in git)

**Frontend Security Review** (nw-frontend):
- [ ] XSS prevention
- [ ] CSRF token handling
- [ ] Secure token storage (localStorage vs sessionStorage)
- [ ] CORS handling
- [ ] Dependencies audit (npm audit)
- [ ] No hardcoded secrets
- [ ] Sensitive data not logged

**Security Requirements from REQUIREMENTS_TEMPLATE.md**:
- [Requirement 1]
- [Requirement 2]
[... from your section 12]

For each issue found:
1. Describe the vulnerability
2. Location in code
3. Recommended fix
4. Implementation steps

Also provide:
1. Security headers to add (HSTS, X-Frame-Options, CSP, etc)
2. npm audit output and fixes needed
3. Security checklist before production
```

### What to do:
- Review security recommendations
- Implement fixes
- Run `npm audit` in both projects
- Add security headers middleware
- Test everything still works

---

## Key Takeaways

### When writing prompts to AI:

✅ **DO**:
- Reference your specific documents
- Include file paths
- Paste relevant sections from REQUIREMENTS_TEMPLATE.md
- Copy exact requirements from NetaWin_HLD_v2.docx
- Specify exact endpoint paths from API.md
- Include business rules from REQUIREMENTS_TEMPLATE.md

❌ **DON'T**:
- Use generic prompts without customization
- Skip the document references
- Assume AI will remember previous context (remind it each time)
- Miss requirements because you didn't share them

### Document Reference Pattern

```
Reference documents:
- [Document 1]: What it contains
- [Document 2]: What it contains
- [Document 3]: What it contains

Based on these documents:
[Specific requirement from document]

[Specific requirement from document]

Please implement...
```

### Template for Your Prompts

```
[What I want]: [From which document]

Reference:
- NetaWin_HLD_v2.docx: [What to find]
- NETAWI~3.docx: [What to find]
- REQUIREMENTS_TEMPLATE.md: [What to find]
- [Previous outputs]: [What to find]

Based on these, please:
1. [Requirement from docs]
2. [Requirement from docs]
3. [Requirement from docs]

Create these files:
- [file 1]
- [file 2]

Validate by:
- [Validation step 1]
- [Validation step 2]
```

---

## How to Get Started RIGHT NOW

1. **Open** DEVELOPMENT_SEQUENCE.md
2. **Go to** STEP 1 (Ask AI to Understand Requirements)
3. **Copy** the prompt from that section
4. **Customize** with your document details
5. **Paste** to AI and press send
6. **Follow** the sequence step by step

---

**Ready? Start with STEP 1 in DEVELOPMENT_SEQUENCE.md!** 🚀
