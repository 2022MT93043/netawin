# NetaWin - AI Development Sequence Guide

**Purpose**: Exact steps to follow when asking AI to read your documentation and build your application

---

## 📌 Key Decision: Document References

### YES - Add Document References to Prompts

You **SHOULD** reference your documentation files in prompts because:
✅ AI knows exactly where to find information
✅ Reduces back-and-forth clarification
✅ Ensures AI has all context needed
✅ Makes prompts self-contained and actionable
✅ Prevents information gaps

### How to Reference Documents

**Option 1: Direct File References** (Best for your case)
```
Please read the following documentation files from my project:
- Design Document: NetaWin_HLD_v2.docx (contains architecture and feature specifications)
- Requirements Document: NETAWI~3.docx (contains detailed requirements and business rules)
- These files are in: c:\Users\kanch\vscode-workspace\netawin\

Based on these documents, please...
```

**Option 2: Inline Information**
If AI can't read files, paste relevant sections directly:
```
Based on the following requirements from our design document:

[Paste relevant sections]

Please implement...
```

**Option 3: Hybrid Approach** (Recommended)
```
I have documentation files (NetaWin_HLD_v2.docx and NETAWI~3.docx) in my workspace.
I'm also providing key details below from the REQUIREMENTS_TEMPLATE.md I filled out:

[Key sections from REQUIREMENTS_TEMPLATE.md]

Please use these + reference the files for any additional context needed...
```

---

## 📋 Step-by-Step Development Sequence

Follow these steps IN ORDER when asking AI to build your application:

---

## STEP 0: Pre-Development Setup (Do This First - Don't Ask AI)

### Tasks (You do these):
- [ ] Read GETTING_STARTED.md (this workspace)
- [ ] Read PROMPT_USAGE_GUIDE.md
- [ ] Open REQUIREMENTS_TEMPLATE.md
- [ ] Open your documentation: NetaWin_HLD_v2.docx and NETAWI~3.docx
- [ ] Fill out REQUIREMENTS_TEMPLATE.md completely
- [ ] Keep filled REQUIREMENTS_TEMPLATE.md open for reference

**Validation**: REQUIREMENTS_TEMPLATE.md is 90%+ complete

---

## STEP 1: Ask AI to Read & Understand Your Requirements

### When: BEFORE you ask for any code

### Prompt to Give AI:

```
I'm building a full-stack application called "NetaWin" with these components:
- Backend: nw-backend (Node.js/Express/TypeScript)
- Frontend: nw-frontend (React/TypeScript)

I have the following documentation:
1. Design Document: NetaWin_HLD_v2.docx
2. Requirements Document: NETAWI~3.docx
3. Requirements Template (filled): REQUIREMENTS_TEMPLATE.md

File locations: c:\Users\kanch\vscode-workspace\netawin\

Please:
1. Read all three documents carefully
2. Summarize the key requirements
3. List all entities/resources
4. List all features
5. List all user roles
6. Confirm you understand before I ask you to start coding

Please organize your summary as:
- Project Overview
- Technology Stack
- Entities (with relationships)
- Features (prioritized)
- User Roles & Permissions
- Key API Endpoints
- Any Questions/Clarifications Needed
```

### AI Response to Expect:
AI summarizes everything it read and asks clarifying questions

### Your Next Action:
Review the summary and provide clarifications/corrections before proceeding

**Validation**: AI correctly understands all requirements

---

## STEP 2: Setup Phase (Phase 0) - Project Structure

### When: AI has confirmed understanding of requirements

### Prompt to Give AI:

```
Now let's start building the application. Let's begin with PHASE 0: Project Setup.

Based on the requirements you just reviewed, please execute these prompts:

[COPY PROMPT 0.1 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Prompt 0.1: Backend Project Initialization

Create a complete backend project structure for "nw-backend" with the following specifications:

From the NetaWin requirements:
- Framework: Express.js with Node.js
- Language: TypeScript with strict mode
- Database: MongoDB with Mongoose
- Package Manager: npm

Key entities to support (from requirements):
[List your entities: e.g., User, Product, Order, Payment, Review]

Authentication:
- JWT-based with refresh tokens
- Token expiration: [your value]
- Roles: [list your roles]

Key features to consider in structure:
[List 3-5 main features]

Please create:
1. Complete folder structure
2. package.json with dependencies
3. .gitignore file
4. .env.example file
5. TypeScript configuration (tsconfig.json)
6. Basic README with setup instructions
7. All necessary config files

Do NOT implement features yet - just the project structure and configuration.
```

### AI Response to Expect:
Complete backend project structure with files

### Your Next Action:
1. Create the nw-backend folder in your workspace
2. Copy all files AI generated into nw-backend
3. Run `npm install`
4. Verify no errors

**Validation**: 
- nw-backend folder created
- npm install succeeds
- No build errors

---

## STEP 3: Setup Frontend (Phase 0 continued)

### Prompt to Give AI:

```
Now let's setup the frontend using PHASE 0 - Prompt 0.2.

[COPY PROMPT 0.2 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Prompt 0.2: Frontend Project Initialization

Create a complete frontend project structure for "nw-frontend" with specifications:

From NetaWin requirements:
- Framework: React 18+
- Language: TypeScript with strict mode
- Build Tool: Vite
- Package Manager: npm
- State Management: Redux Toolkit (or specify yours)
- Styling: Tailwind CSS

Key pages needed (from requirements):
[List all pages: e.g., Login, Dashboard, ProductList, etc.]

Key components structure:
[List main component categories]

API endpoints it will consume:
[List 5-10 main endpoint paths from your API design]

Please create:
1. Complete folder structure
2. package.json with dependencies
3. .gitignore file
4. .env.example file
5. TypeScript configuration (tsconfig.json)
6. Vite configuration (vite.config.ts)
7. Basic README with setup instructions
8. Sample .env file

Do NOT implement features yet - just structure and configuration.
```

### Your Next Action:
1. Create the nw-frontend folder in your workspace
2. Copy all files into nw-frontend
3. Run `npm install`
4. Run `npm run dev`
5. Verify it starts without errors

**Validation**:
- nw-frontend folder created
- npm install succeeds
- `npm run dev` works and shows localhost:5173 (or similar)

---

## STEP 4: API Design (Phase 1) - Specification

### Prompt to Give AI:

```
Now let's design the complete API using PHASE 1 - Prompt 1.1.

Based on the NetaWin requirements and REQUIREMENTS_TEMPLATE.md I've filled out, 
please create comprehensive API documentation.

[COPY PROMPT 1.1 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE WITH]:

Key Details:
- Base URL: /api/v1
- Authentication: JWT Bearer Token
- Response Format: JSON
- Pagination: page, limit (default 20)
- Sorting: sort parameter with field name

Entities and their endpoints:
[List each entity with its CRUD operations]

Example: For User entity:
- POST /api/v1/auth/register (create new user)
- POST /api/v1/auth/login (authenticate)
- GET /api/v1/users/:id (get user by id)
- PUT /api/v1/users/:id (update user)
- GET /api/v1/users (list all users with pagination)
- DELETE /api/v1/users/:id (delete user)

[Do same for all entities]

For each endpoint document:
- HTTP Method
- Path
- Authentication required (yes/no)
- Request body schema (if applicable)
- Query parameters (if applicable)
- Response schema (success and error cases)
- Status codes (200, 201, 400, 401, 403, 404, 500, etc)
- Example request and response
- Business rules/validation

Please format as clear API documentation with all endpoints grouped by resource.
```

### Your Next Action:
1. Create `documentation/API.md` in your workspace
2. Copy the API documentation AI generated
3. Review against your REQUIREMENTS_TEMPLATE.md
4. Ask AI for corrections if anything is missing

**Validation**:
- All endpoints documented
- All request/response schemas defined
- Clear error handling documented
- Examples provided for each endpoint

---

## STEP 5: API Data Models (Phase 1)

### Prompt to Give AI:

```
Now let's define the data models using PHASE 1 - Prompt 1.2.

Based on NetaWin requirements, please define complete data models for all entities.

[COPY PROMPT 1.2 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Entities to document:
[List each from REQUIREMENTS_TEMPLATE.md]

For each entity, please provide:
- Entity name
- Description
- All fields with:
  - Field name
  - Data type (String, Number, Boolean, Date, ObjectId, Array, etc)
  - Required (yes/no)
  - Unique (yes/no)
  - Default value (if applicable)
  - Validation rules (min/max length, pattern, enum values)
  - Description
- Relationships to other entities (foreign keys)
- Indexes needed for performance
- Example documents (2-3 sample records with realistic data)
- Timestamps (createdAt, updatedAt)
- Soft delete fields (if applicable)

Business rules for each entity:
[List any special rules or constraints]

Please provide this in a clear format like:

---
## User Entity
Description: Represents application users
Fields:
- id: ObjectId, required, unique, primary key
- email: String, required, unique, email format validation
- password: String, required, min 8 chars (will be hashed)
- name: String, required
- role: Enum ['user', 'admin'], default 'user'
... etc
---
```

### Your Next Action:
1. Create `documentation/DATA_MODELS.md`
2. Copy the data models documentation
3. Review for completeness
4. This will be reference for backend implementation

**Validation**:
- All entities documented
- All relationships clear
- Validations specified
- Examples provided

---

## STEP 6: Backend Implementation - Database (Phase 2)

### Prompt to Give AI:

```
Now let's implement the backend database layer using PHASE 2 - Prompt 2.1.

Please read:
- The API documentation we just created (API.md)
- The data models we just created (DATA_MODELS.md)
- NetaWin_HLD_v2.docx for any database-specific requirements

Now implement the database setup:

[COPY PROMPT 2.1 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Database Setup for nw-backend:

Database: MongoDB with Mongoose ODM
Connection: MongoDB Atlas (or local MongoDB)

Create Mongoose schemas and models for these entities:
[List entities]

For each entity:
1. Mongoose schema definition
2. Field validations (min/max, patterns, enums)
3. Timestamps (createdAt, updatedAt)
4. Indexes (unique, compound indexes for queries)
5. Relationships/references to other models
6. Example model methods (toJSON, validation, etc)

Additional files needed:
1. src/config/database.ts - Database connection setup
2. src/models/ folder with all model files
3. src/utils/db.ts - Database utilities
4. Seed data file for testing (optional)
5. .env.example updated with MongoDB URI

Please create:
- All model files in src/models/
- Database connection configuration
- Proper error handling
- Connection pool setup
- All validation rules from DATA_MODELS.md
```

### Your Next Action:
1. Copy generated files into nw-backend
2. Update .env with your MongoDB connection string
3. Run `npm run dev` to verify no errors
4. Optional: Run seed script to populate test data

**Validation**:
- Backend starts without errors
- Database models created
- Can connect to MongoDB
- Models have all fields from DATA_MODELS.md

---

## STEP 7: Backend - Authentication (Phase 2)

### Prompt to Give AI:

```
Now let's implement authentication using PHASE 2 - Prompt 2.2.

Based on API.md which shows these auth endpoints:
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- POST /api/v1/auth/refresh
- POST /api/v1/auth/logout

And these roles from requirements: [list your roles]

[COPY PROMPT 2.2 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Please implement:

1. Authentication Service (src/services/authService.ts):
   - User registration with password hashing (bcrypt)
   - User login with JWT token generation
   - Token refresh mechanism
   - Password reset (optional)
   - Email verification (optional if in requirements)

2. Middleware (src/middleware/auth.ts):
   - JWT token validation
   - User extraction from token
   - Authentication check
   - Error handling

3. Controllers (src/controllers/authController.ts):
   - Register endpoint (POST /api/v1/auth/register)
   - Login endpoint (POST /api/v1/auth/login)
   - Refresh endpoint (POST /api/v1/auth/refresh)
   - Logout endpoint (POST /api/v1/auth/logout)

4. Configuration:
   - JWT secret in .env
   - Token expiration time: [your value from requirements]
   - Algorithm: HS256
   - Refresh token strategy

5. Security features:
   - Password hashing with bcrypt
   - Secure token storage
   - Rate limiting on auth endpoints
   - Error messages don't reveal if email exists/not
   - Account lockout after failed attempts (optional)

6. TypeScript types (src/types/auth.ts):
   - AuthRequest
   - AuthResponse
   - TokenPayload
   - User with roles

Please create all files with proper error handling and validation.
```

### Your Next Action:
1. Copy generated auth files into nw-backend
2. Update routes to include auth endpoints
3. Test with Postman/Insomnia:
   - POST /api/v1/auth/register (create user)
   - POST /api/v1/auth/login (get token)
   - POST /api/v1/auth/refresh (refresh token)
   - Try accessing protected route (should work with token, fail without)

**Validation**:
- Registration works, user saved to DB
- Login returns JWT token
- Token refresh works
- Protected routes require valid token

---

## STEP 8: Backend - Core Business Logic (Phase 2)

### Prompt to Give AI:

```
Now let's implement all business logic endpoints using PHASE 2 - Prompt 2.3.

Reference:
- API.md for exact endpoint specifications
- REQUIREMENTS_TEMPLATE.md for business rules
- NetaWin_HLD_v2.docx for feature details

[COPY PROMPT 2.3 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

For each of these features/modules:
[List your features: e.g., Products, Orders, Reviews, Payments, etc.]

For each feature, implement:

1. Model (if not already created)
2. Controller (src/controllers/[feature]Controller.ts)
   - GET /api/v1/[feature] (list with pagination, filtering, sorting)
   - GET /api/v1/[feature]/:id (detail)
   - POST /api/v1/[feature] (create)
   - PUT /api/v1/[feature]/:id (update)
   - DELETE /api/v1/[feature]/:id (delete)
   - Any custom endpoints from API.md

3. Service (src/services/[feature]Service.ts)
   - Business logic for each operation
   - Validation logic
   - Error scenarios

4. Routes (src/routes/[feature]Routes.ts)
   - All endpoints
   - Authentication checks
   - Authorization checks (who can access)

5. Middleware
   - Input validation
   - Error handling
   - Response formatting

Business rules to implement:
[List from your REQUIREMENTS_TEMPLATE.md]

Validation rules:
[List from DATA_MODELS.md]

Error scenarios to handle:
[List potential errors and expected responses]

Output format for each endpoint:
{
  "success": true/false,
  "data": {...},
  "error": "error message if failed",
  "message": "success message"
}
```

### Your Next Action:
1. Copy all generated endpoint files
2. Update main Express app to include all routes
3. Test all endpoints with Postman:
   - List endpoints (GET)
   - Detail endpoints (GET /:id)
   - Create endpoints (POST)
   - Update endpoints (PUT)
   - Delete endpoints (DELETE)
4. Test validations
5. Test error scenarios

**Validation**:
- All endpoints working
- CRUD operations functional
- Validations working
- Error messages clear
- Response format consistent

---

## STEP 9: Backend - Testing (Phase 2)

### Prompt to Give AI:

```
Now let's add comprehensive tests using PHASE 2 - Prompt 2.5.

We need tests for:
- All services
- All controllers
- All routes
- Authentication
- Authorization

[COPY PROMPT 2.5 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Setup:
- Test framework: Jest
- HTTP testing: Supertest (for API tests)
- Mocking: Jest mocks for database

Tests to create:

1. Authentication Tests (tests/auth.test.ts):
   - Registration validation
   - Login success/failure
   - Token refresh
   - Invalid token handling

2. Business Logic Tests (tests/[feature].test.ts for each feature):
   - List operations with pagination
   - Detail retrieval
   - Create with valid/invalid data
   - Update operations
   - Delete operations
   - Authorization checks

3. Error Handling Tests:
   - 400 Bad Request scenarios
   - 401 Unauthorized scenarios
   - 403 Forbidden scenarios
   - 404 Not Found scenarios
   - 500 Server Error scenarios

4. Database Tests:
   - Model validations
   - Relationships
   - Indexes
   - Seed data

Test coverage target: 80%+

Please create:
- tests/ folder structure
- All test files
- Test utilities/helpers
- Test data factories
- Jest configuration

Run with: npm test
```

### Your Next Action:
1. Copy test files into tests/ folder
2. Update package.json with test script if needed
3. Run `npm test`
4. Verify all tests pass
5. Check coverage with `npm test -- --coverage`

**Validation**:
- All tests pass
- Coverage > 80%
- No failing tests

---

## STEP 10: Frontend - Pages & Navigation (Phase 3)

### 🎨 DESIGN PRINCIPLE - READ THIS FIRST:
**Never use standard dark-mode or generic gray-900 backgrounds**

Before giving this prompt to AI:
1. Make sure you filled REQUIREMENTS_TEMPLATE.md section 14 (Design & Branding)
2. Have your custom colors ready: Primary, Secondary, Accent, Background, Text
3. Include these colors in the prompt below

If you haven't defined custom colors yet:
- ⚠️ STOP and go fill REQUIREMENTS_TEMPLATE.md section 14
- Define your branded color scheme
- Then come back to this step

### Prompt to Give AI:

```
Now let's build the frontend starting with pages using PHASE 3 - Prompt 3.1.

🎨 DESIGN CONSTRAINT (Critical): Never use standard dark-mode or generic gray-900 backgrounds.
Use these custom branded colors from REQUIREMENTS_TEMPLATE.md section 14:
- Primary Color: [from your REQUIREMENTS_TEMPLATE.md]
- Secondary Color: [from your REQUIREMENTS_TEMPLATE.md]
- Background Color: [your custom color - NOT gray-900]
- Text Color: [from your REQUIREMENTS_TEMPLATE.md]
- Accent Color: [from your REQUIREMENTS_TEMPLATE.md]

Reference:
- REQUIREMENTS_TEMPLATE.md for pages needed
- NetaWin_HLD_v2.docx for design/layout

[COPY PROMPT 3.1 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Pages to create (using custom color scheme above):
[List all pages: Login, Dashboard, ProductList, ProductDetail, etc.]

For each page create:
1. Page component (src/pages/[Page].tsx)
2. Proper structure and semantics
3. Responsive design for mobile/tablet/desktop
4. Loading states
5. Error states
6. Empty states (when no data)

Also create:
1. Navigation component (src/components/Navigation.tsx)
   - Menu items for all pages
   - Active page highlighting
   - Mobile responsive (hamburger menu)

2. Layout component (src/components/Layout.tsx)
   - Header/Navigation
   - Sidebar (if needed)
   - Footer
   - Main content area

3. Router setup (src/App.tsx)
   - React Router with all page routes
   - Protected routes (require login)
   - Redirect logic

4. Types file (src/types/pages.ts)
   - Page prop types
   - Page state types

Pages needed:
[List all your pages]

Please use TypeScript, Tailwind CSS for styling.
```

### Your Next Action:
1. Copy all page components into src/pages/
2. Copy components into src/components/
3. Update src/App.tsx with routing
4. Run `npm run dev`
5. Verify all pages load and navigation works

**Validation**:
- All pages render
- Navigation works
- Routes respond correctly
- No console errors

---

## STEP 11: Frontend - Components (Phase 3)

### Prompt to Give AI:

```
Now let's create reusable components using PHASE 3 - Prompt 3.2.

🎨 DESIGN CONSTRAINT: Never use standard dark-mode or generic gray-900 backgrounds.
Use custom branded colors from REQUIREMENTS_TEMPLATE.md section 14 instead.

[COPY PROMPT 3.2 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Components to create:

UI Components:
- Button (with variants: primary, secondary, danger)
- Input field with validation display
- TextArea
- Select dropdown
- Checkbox
- Radio button
- Modal/Dialog
- Toast/Alert
- Loading spinner
- Card
- Badge

Form Components:
- Form wrapper
- Form input with label and error
- Form submit button

Layout Components:
- Container
- Grid
- Flex/Stack
- Divider

Data Display Components:
- Table
- List
- Pagination
- Empty state
- Error state
- Loading skeleton

Each component needs:
- Props with TypeScript types
- Multiple variants
- Size options (sm, md, lg)
- Proper Tailwind styling
- Accessibility attributes
- Example usage

Please create in src/components/[category]/[Component].tsx

Create index.ts files for easier imports.
```

### Your Next Action:
1. Copy components into src/components/
2. Update pages to use new components
3. Test that pages still render correctly
4. Run `npm run dev`

**Validation**:
- All components render
- Props work correctly
- Styling looks good
- Accessible

---

## STEP 12: Frontend - State Management (Phase 3)

### Prompt to Give AI:

```
Now let's setup state management using PHASE 3 - Prompt 3.3.

[COPY PROMPT 3.3 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Using Redux Toolkit, create:

1. Store configuration (src/store/index.ts)
   - Store setup
   - Middleware configuration
   - DevTools integration

2. For each feature create a slice:

   Example structure for User feature:
   - src/store/slices/userSlice.ts
     - State shape: { user: null, loading: false, error: null }
     - Actions: setUser, clearUser, fetchUser
     - Reducers: handle actions
     - Thunks: async operations

   Create slices for:
   [List your features: auth, products, orders, etc.]

3. Selectors (src/store/selectors/[feature].ts)
   - Select specific data from store
   - Memoized selectors

4. Types (src/store/types.ts)
   - RootState type
   - AppDispatch type

5. Integration:
   - Provider in main.tsx
   - Use hooks (useSelector, useDispatch) in components

Please organize store/ as:
src/store/
  ├── slices/
  │   ├── authSlice.ts
  │   ├── productSlice.ts
  │   └── ...
  ├── selectors/
  │   ├── authSelectors.ts
  │   └── ...
  ├── types.ts
  └── index.ts
```

### Your Next Action:
1. Copy store files into src/store/
2. Update src/main.tsx to include Provider
3. Update pages to use Redux hooks
4. Test in browser dev tools (Redux tab)

**Validation**:
- Redux store works
- State updates visible in DevTools
- Components receive state correctly

---

## STEP 13: Frontend - API Integration (Phase 3)

### Prompt to Give AI:

```
Now let's integrate with backend API using PHASE 3 - Prompt 3.4.

Based on API.md we created earlier:

[COPY PROMPT 3.4 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Create API service layer:

1. Axios configuration (src/services/api.ts)
   - Base URL configuration
   - Request/response interceptors
   - Authentication token handling
   - Error handling
   - Retry logic

2. For each API endpoint create a service:

   Example - User service (src/services/userService.ts):
   - register(email, password, name)
   - login(email, password)
   - logout()
   - getProfile()
   - updateProfile(data)
   - getAllUsers(page, limit, filters)
   - getUser(id)
   - deleteUser(id)

   Create services for:
   [List all your features]

3. Error handling:
   - Consistent error response format
   - User-friendly error messages
   - Error logging

4. TypeScript types (src/types/api.ts):
   - Response types for each endpoint
   - Error response type
   - Request types

5. Environment variables:
   - VITE_API_BASE_URL in .env

Integration with Redux:
- Thunks call these services
- Services return data to Redux
- Redux state updates

Environment config:
- .env.development: http://localhost:3000/api/v1
- .env.production: your-production-domain/api/v1
```

### Your Next Action:
1. Copy service files into src/services/
2. Update .env files with API URL
3. Update Redux thunks to use services
4. Test API calls in browser

**Validation**:
- API calls work (check Network tab)
- Responses received correctly
- Errors handled gracefully
- Data flows to Redux store

---

## STEP 14: Frontend - Forms & Validation (Phase 3)

### Prompt to Give AI:

```
Now let's implement forms with validation using PHASE 3 - Prompt 3.5.

Using React Hook Form for form handling:

[COPY PROMPT 3.5 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Forms to create:

1. Login Form (src/pages/LoginPage.tsx)
   - Fields: email, password
   - Validations: email format, password required
   - Submit to login endpoint
   - Error display
   - Loading state during submission

2. Register Form (src/pages/RegisterPage.tsx)
   - Fields: email, password, confirmPassword, name
   - Validations: email format, password strength, passwords match
   - Terms agreement checkbox
   - Submit to register endpoint

3. [Feature] Form for each CRUD feature
   - Create Form: all fields for creation
   - Edit Form: all fields for editing, pre-populate with data
   - Delete Confirmation: confirm before deleting

For each form:
- React Hook Form setup
- Field validations (required, min/max, pattern, custom)
- Error message display
- Loading state during submission
- Success/error feedback
- Form reset after submission
- Accessibility (labels, error IDs, etc)
- TypeScript types for form data

Client-side validation rules:
[List from DATA_MODELS.md]

Please create forms in pages or components as needed.
```

### Your Next Action:
1. Copy form code into pages/components
2. Test form validations
3. Test form submission
4. Test error handling

**Validation**:
- Forms validate correctly
- Submit sends to backend
- Errors display properly
- Success feedback shown

---

## STEP 15: Frontend - Authentication UI (Phase 3)

### 🎨 Design Constraint Reminder:
**Never use standard dark-mode or generic gray-900 backgrounds**
- Auth pages should match your branded color scheme
- Use custom colors from REQUIREMENTS_TEMPLATE.md section 14

### Prompt to Give AI:

```
Now let's implement auth UI and flows using PHASE 3 - Prompt 3.6.

🎨 DESIGN CONSTRAINT: Never use standard dark-mode or generic gray-900 backgrounds.
Use your custom branded colors:
- Primary: [from your requirements]
- Secondary: [from your requirements]
- Background: [custom color, NOT gray-900]
- Text: [from your requirements]

[COPY PROMPT 3.6 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Implement:

1. Protected Routes Component
   - Check if user authenticated
   - Redirect to login if not
   - Show page if authenticated

2. Login Page Flow
   - Display login form
   - Call login API on submit
   - Store token in localStorage
   - Redirect to dashboard on success
   - Show error message on failure

3. Register Page Flow
   - Display register form
   - Validate fields
   - Call register API
   - Auto-login or redirect to login
   - Show success message

4. Logout
   - Clear token from localStorage
   - Clear user from Redux store
   - Redirect to login page

5. Profile Page
   - Show logged-in user info
   - Option to logout
   - Option to change password (if implemented)

6. Session Management
   - Check if token expired
   - Prompt user to login again
   - Or auto-refresh token

Features:
- Token stored in localStorage
- Token sent with every API request (via interceptor)
- Automatic logout on token expiry
- Remember me (optional)
- Redirect to intended page after login

Create:
- ProtectedRoute.tsx component
- LoginPage.tsx
- RegisterPage.tsx
- useAuth custom hook
```

### Your Next Action:
1. Copy auth components
2. Update routes to use ProtectedRoute
3. Test login/logout flow
4. Test protected routes

**Validation**:
- Login/register works
- Token stored
- Protected routes blocked without login
- Logout works
- Auto-redirect after login

---

## STEP 16: Frontend - Testing (Phase 3)

### Prompt to Give AI:

```
Now let's add frontend tests using PHASE 3 - Prompt 3.7.

[COPY PROMPT 3.7 FROM DEVELOPMENT_PROMPTS.md AND CUSTOMIZE]:

Using Jest and React Testing Library:

1. Component Tests (tests/components/[Component].test.tsx)
   - Component renders
   - Props work correctly
   - User interactions work
   - Conditional rendering
   - Error states

2. Page Tests (tests/pages/[Page].test.tsx)
   - Page renders
   - Navigation works
   - Data loads
   - Forms submit correctly

3. Integration Tests (tests/integration/[feature].test.tsx)
   - Login flow
   - Feature workflows
   - API integration

4. State Management Tests (tests/store/[slice].test.ts)
   - Reducers
   - Selectors
   - Thunks with mocked API

Tests to create:
- LoginPage tests
- [Feature] page tests
- Component tests for major components
- API service tests (with mocked API)

Test coverage target: 80%+

Run with: npm test
```

### Your Next Action:
1. Copy test files into tests/
2. Run `npm test`
3. Check coverage

**Validation**:
- All tests pass
- Coverage > 80%

---

## STEP 17: Integration - Connect Frontend & Backend (Phase 4)

### Prompt to Give AI:

```
Now let's integrate frontend and backend using PHASE 4 - Prompt 4.1.

[COPY PROMPT 4.1 FROM DEVELOPMENT_PROMPTS.md]:

Testing integration:

1. Start both servers:
   - Backend: npm run dev (port 3000)
   - Frontend: npm run dev (port 5173)

2. Test end-to-end workflows:
   - Register new user
   - Login
   - Access protected pages
   - Create/edit/delete operations
   - Logout

3. Verify:
   - No CORS errors
   - API calls work
   - Data persists
   - Error handling works
   - Loading states display

4. Test across workflows:
   - List → Detail → Edit → Delete
   - Create → List → View created item
   - All user role scenarios
```

### Your Next Action:
1. Start backend: `cd nw-backend && npm run dev`
2. Start frontend: `cd nw-frontend && npm run dev`
3. Test workflows manually
4. Fix any issues

**Validation**:
- Frontend connects to backend
- All workflows work end-to-end
- No errors in console

---

## STEP 18: Environment Configuration (Phase 4)

### Prompt to Give AI:

```
Now let's setup environment configuration using PHASE 4 - Prompt 4.2.

[COPY PROMPT 4.2 FROM DEVELOPMENT_PROMPTS.md]:

Create .env files for:

Backend (nw-backend):
.env.development:
  NODE_ENV=development
  PORT=3000
  MONGODB_URI=mongodb+srv://[user:pass]@[cluster].mongodb.net/[db]
  JWT_SECRET=your-secret-key
  JWT_EXPIRY=24h
  LOG_LEVEL=debug

.env.production:
  NODE_ENV=production
  PORT=3000
  MONGODB_URI=[production atlas uri]
  JWT_SECRET=[production secret]
  JWT_EXPIRY=24h
  LOG_LEVEL=info

Frontend (nw-frontend):
.env.development:
  VITE_API_BASE_URL=http://localhost:3000/api/v1
  VITE_LOG_LEVEL=debug

.env.production:
  VITE_API_BASE_URL=https://[your-domain]/api/v1
  VITE_LOG_LEVEL=info

Please create:
- All .env files for each environment
- .env.example files (with placeholder values)
- Environment loading configuration
- Documentation on which env var goes where
```

### Your Next Action:
1. Copy .env files
2. Update with your actual values
3. Add .env to .gitignore
4. Commit .env.example to git

**Validation**:
- Backend connects with development .env
- Frontend connects to backend
- .env.example shows all required vars

---

## STEP 19: Documentation (Phase 4)

### Prompt to Give AI:

```
Now let's create complete documentation using PHASE 4 - Prompt 4.3.

[COPY PROMPT 4.3 FROM DEVELOPMENT_PROMPTS.md]:

Create:

1. Backend documentation (nw-backend/README.md):
   - Setup and installation
   - Environment variables needed
   - How to run development server
   - How to run tests
   - API documentation link
   - Project structure explanation
   - How to add new endpoints

2. Frontend documentation (nw-frontend/README.md):
   - Setup and installation
   - Environment variables needed
   - How to run development server
   - How to run tests
   - How to build for production
   - Component library guide
   - State management guide

3. Project documentation (root README.md):
   - Project overview
   - Architecture diagram description
   - Setup instructions (both frontend and backend)
   - Running the full stack
   - Development workflow
   - Deployment instructions
   - Troubleshooting

4. API documentation (documentation/API.md):
   - Should already exist from earlier
   - Update with actual implementation details

5. Developer guide (DEVELOPMENT.md):
   - Code style guide
   - Naming conventions
   - Folder structure
   - How to add new features
   - Testing requirements
```

### Your Next Action:
1. Copy documentation files
2. Update with your project details
3. Review for accuracy
4. Add to git

**Validation**:
- All documentation complete
- Instructions are accurate
- No broken links

---

## STEP 20: Docker & Containerization (Phase 4)

### Prompt to Give AI:

```
Now let's setup Docker using PHASE 4 - Prompt 4.4.

[COPY PROMPT 4.4 FROM DEVELOPMENT_PROMPTS.md]:

Create:

1. Backend Dockerfile (nw-backend/Dockerfile)
   - Node.js base image
   - Multi-stage build
   - Install dependencies
   - Build application
   - Run application

2. Frontend Dockerfile (nw-frontend/Dockerfile)
   - Node.js base for build
   - Nginx base for serving
   - Build React app
   - Serve with Nginx
   - Configure SPA routing

3. docker-compose.yml (root)
   - Backend service
   - Frontend service
   - MongoDB service
   - Environment variables
   - Port mappings
   - Health checks
   - Networks

4. .dockerignore files
   - Exclude unnecessary files

Testing:
- Run: docker-compose up
- Access: http://localhost (frontend), http://localhost:3000 (backend)
- Verify: Both services working
```

### Your Next Action:
1. Copy Dockerfile files
2. Create docker-compose.yml
3. Run `docker-compose up`
4. Test in browser

**Validation**:
- Docker images build
- Services run in containers
- Can access frontend and backend
- Services communicate

---

## STEP 21: CI/CD Pipeline (Phase 4)

### Prompt to Give AI:

```
Now let's setup CI/CD using PHASE 4 - Prompt 4.5.

[COPY PROMPT 4.5 FROM DEVELOPMENT_PROMPTS.md]:

Using GitHub Actions, create:

1. Backend workflow (.github/workflows/backend.yml)
   - Trigger on push/PR to main
   - Run tests
   - Build Docker image
   - Push to registry (if configured)
   - Deploy to staging

2. Frontend workflow (.github/workflows/frontend.yml)
   - Trigger on push/PR to main
   - Run tests
   - Build application
   - Check bundle size
   - Deploy to staging

3. Deployment workflow (.github/workflows/deploy.yml)
   - Trigger on release
   - Deploy to production
   - Health checks
   - Rollback on failure

Include:
- Test execution
- Coverage reporting
- Build steps
- Deployment steps
- Secrets management (database URI, API keys)
```

### Your Next Action:
1. Create .github/workflows/ folder
2. Copy workflow files
3. Push to GitHub
4. Verify workflows trigger
5. Check Actions tab in GitHub

**Validation**:
- Workflows trigger on push
- Tests run
- Builds succeed
- No errors

---

## STEP 22: Security Review (Phase 5)

### Prompt to Give AI:

```
Now let's do security review using PHASE 5 - Prompt 5.2.

[COPY PROMPT 5.2 FROM DEVELOPMENT_PROMPTS.md]:

Review and harden:

Backend:
- SQL/NoSQL injection prevention
- XSS prevention
- CSRF protection
- Authentication security
- Authorization checks
- Input validation
- Password hashing
- Token security
- Rate limiting
- HTTPS setup
- Security headers
- Dependency audit (npm audit)

Frontend:
- XSS prevention
- CSRF token handling
- Secure token storage
- Dependency audit
- CSP headers
- CORS handling

Please:
1. Review all code for security issues
2. Suggest fixes
3. Add security headers middleware
4. Run npm audit
5. Fix any vulnerabilities
```

### Your Next Action:
1. Review suggested security fixes
2. Implement recommendations
3. Run npm audit in both projects
4. Fix or update vulnerable dependencies
5. Add security headers

**Validation**:
- No security vulnerabilities
- npm audit clean
- Security headers configured

---

## STEP 23: Performance Optimization (Phase 5)

### Prompt to Give AI:

```
Now let's optimize performance using PHASE 5 - Prompt 5.3.

[COPY PROMPT 5.3 FROM DEVELOPMENT_PROMPTS.md]:

Backend optimization:
- Review database queries
- Add indexes where needed
- Implement caching
- Optimize API responses
- Check response times

Frontend optimization:
- Code splitting
- Lazy loading
- Image optimization
- Bundle size analysis
- Lighthouse audit

Please:
1. Analyze current performance
2. Suggest optimizations
3. Implement improvements
4. Re-run Lighthouse
5. Check response times

Target:
- Lighthouse score > 90
- API response < 200ms (90th percentile)
```

### Your Next Action:
1. Review optimization suggestions
2. Implement changes
3. Run Lighthouse audit
4. Monitor API response times

**Validation**:
- Lighthouse score > 90
- API responses fast
- Bundle size reasonable

---

## STEP 24: Pre-Launch Checklist (Phase 6)

### Prompt to Give AI:

```
Let's verify everything is ready using PHASE 6 - Prompt 6.1.

[COPY PROMPT 6.1 FROM DEVELOPMENT_PROMPTS.md]:

Go through complete pre-launch checklist:

Code Quality:
- ✅ All tests passing
- ✅ Code coverage > 80%
- ✅ No linting errors
- ✅ No TypeScript errors

Security:
- ✅ Security review done
- ✅ npm audit clean
- ✅ No vulnerabilities
- ✅ Secrets not in code
- ✅ HTTPS configured

Performance:
- ✅ Lighthouse > 90
- ✅ API times acceptable
- ✅ Queries optimized

Functionality:
- ✅ All features work
- ✅ All endpoints tested
- ✅ Forms validate
- ✅ Error handling works

Documentation:
- ✅ README complete
- ✅ API docs complete
- ✅ Setup guides ready
- ✅ Deployment guide ready

Please verify all checklist items are complete.
```

### Your Next Action:
1. Go through each checklist item
2. Fix any failures
3. Run final tests
4. Get approval to deploy

**Validation**:
- All checklist items ✅

---

## STEP 25: Production Deployment (Phase 6)

### Prompt to Give AI:

```
Now let's deploy to production using PHASE 6 - Prompt 6.2.

[COPY PROMPT 6.2 FROM DEVELOPMENT_PROMPTS.md]:

Deployment steps:

1. Backend deployment to [your platform - AWS/GCP/Azure/DigitalOcean]:
   - Setup server/cloud instance
   - Install Node.js
   - Setup MongoDB
   - Deploy Docker container
   - Setup environment variables
   - Configure SSL/TLS

2. Frontend deployment to [your CDN/hosting]:
   - Build: npm run build
   - Deploy to [Vercel/Netlify/S3+CloudFront]
   - Configure domain/DNS
   - Setup SSL/TLS

3. Post-deployment:
   - Verify app accessible
   - Run smoke tests
   - Check monitoring
   - Review logs

Please provide:
1. Step-by-step deployment instructions
2. Server configuration
3. Database backup setup
4. Monitoring setup
5. Rollback plan
```

### Your Next Action:
1. Follow deployment instructions
2. Deploy to production
3. Test all workflows
4. Monitor for errors

**Validation**:
- App accessible at production domain
- All features work
- Monitoring active

---

## STEP 26: Final Verification

### Manual Testing:

```
After deployment, test:

1. User workflows:
   - New user registration
   - Existing user login
   - Feature access and usage
   - Data operations (create, read, update, delete)
   - Logout

2. Error scenarios:
   - Invalid login
   - Network errors
   - Server errors
   - Not found resources

3. Cross-browser:
   - Chrome
   - Firefox
   - Safari
   - Edge

4. Mobile:
   - iOS
   - Android

5. Performance:
   - Page load times
   - API response times
   - Check Lighthouse
```

**Validation**: Everything works in production

---

## Summary: Complete Sequence

| Step | Phase | Action | Duration |
|------|-------|--------|----------|
| 0 | Prep | Read docs, fill REQUIREMENTS_TEMPLATE.md | 1-2 hrs |
| 1 | Phase 0 | Ask AI to read & understand requirements | 30 mins |
| 2 | Phase 0 | Setup backend structure (Prompt 0.1) | 30 mins |
| 3 | Phase 0 | Setup frontend structure (Prompt 0.2) | 30 mins |
| 4 | Phase 1 | Define API spec (Prompt 1.1) | 1 hr |
| 5 | Phase 1 | Define data models (Prompt 1.2) | 1 hr |
| 6 | Phase 2 | Implement database (Prompt 2.1) | 2-3 hrs |
| 7 | Phase 2 | Implement auth (Prompt 2.2) | 2-3 hrs |
| 8 | Phase 2 | Implement business logic (Prompt 2.3) | 5-8 hrs |
| 9 | Phase 2 | Add backend tests (Prompt 2.5) | 3-5 hrs |
| 10 | Phase 3 | Create pages (Prompt 3.1) | 3-4 hrs |
| 11 | Phase 3 | Create components (Prompt 3.2) | 4-6 hrs |
| 12 | Phase 3 | Setup state mgmt (Prompt 3.3) | 2-3 hrs |
| 13 | Phase 3 | Integrate API (Prompt 3.4) | 2-3 hrs |
| 14 | Phase 3 | Create forms (Prompt 3.5) | 3-4 hrs |
| 15 | Phase 3 | Build auth UI (Prompt 3.6) | 2-3 hrs |
| 16 | Phase 3 | Add frontend tests (Prompt 3.7) | 2-3 hrs |
| 17 | Phase 4 | Test integration (Prompt 4.1) | 1-2 hrs |
| 18 | Phase 4 | Setup environments (Prompt 4.2) | 1 hr |
| 19 | Phase 4 | Write documentation (Prompt 4.3) | 2-3 hrs |
| 20 | Phase 4 | Setup Docker (Prompt 4.4) | 2-3 hrs |
| 21 | Phase 4 | Setup CI/CD (Prompt 4.5) | 2-3 hrs |
| 22 | Phase 5 | Security review (Prompt 5.2) | 1-2 hrs |
| 23 | Phase 5 | Performance optimization (Prompt 5.3) | 1-2 hrs |
| 24 | Phase 6 | Pre-launch checklist (Prompt 6.1) | 1 hr |
| 25 | Phase 6 | Production deploy (Prompt 6.2) | 2-3 hrs |
| 26 | Final | Manual testing & verification | 1-2 hrs |

**Total**: 40-50 hours (can be parallel)

---

## Key Rules to Follow

1. **Don't skip Step 0**: Fill REQUIREMENTS_TEMPLATE.md first
2. **Start with Step 1**: Ask AI to read & understand requirements
3. **Follow the sequence**: Each step builds on previous
4. **Test after each step**: Don't accumulate bugs
5. **Reference documents**: Always tell AI what docs to read
6. **Validate completeness**: Check against REQUIREMENTS_TEMPLATE.md
7. **Commit after each phase**: Version control everything

---

**You're ready to start! Follow this sequence step-by-step with AI.** 🚀
