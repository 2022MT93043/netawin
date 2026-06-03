# Git Workflow & Conventions

**Last Updated**: Current Session
**Version**: 1.0.0

---

## Table of Contents

1. [Branch Strategy](#branch-strategy)
2. [Branch Naming](#branch-naming)
3. [Workflow Overview](#workflow-overview)
4. [Commit Message Format](#commit-message-format)
5. [Pull Request Process](#pull-request-process)
6. [Release Process](#release-process)
7. [Common Scenarios](#common-scenarios)

---

## Branch Strategy

We use **Git Flow** with modifications for CI/CD:

```
main (production releases)
  ↑
  └── release (staging/pre-production)
        ↑
        └── develop (main development branch)
              ↑
              ├── feature/* (new features)
              ├── bugfix/* (bug fixes)
              ├── refactor/* (refactoring)
              └── docs/* (documentation)
```

### Branch Descriptions

| Branch | Purpose | Protected | Deployment |
|--------|---------|-----------|------------|
| `main` | Production code | ✅ Yes | Production |
| `release` | Staging/pre-production | ✅ Yes | Staging |
| `develop` | Development integration | ✅ Yes | Development |
| `feature/*` | New features | ❌ No | Feature branch |
| `bugfix/*` | Bug fixes | ❌ No | Feature branch |
| `refactor/*` | Code refactoring | ❌ No | Feature branch |
| `docs/*` | Documentation | ❌ No | Feature branch |

---

## Branch Naming

### Format

```
<type>/<description>
```

### Types

- **feature**: New functionality
- **bugfix**: Bug fixes
- **refactor**: Code restructuring
- **docs**: Documentation changes
- **chore**: Build, dependencies, tooling
- **test**: Test additions/improvements
- **hotfix**: Emergency production fixes (from `main`)

### Description Rules

- Use kebab-case (lowercase with hyphens)
- Be descriptive but concise
- Reference issue number if applicable
- Max 50 characters total

### Examples

```
✅ Good:
feature/campaign-creation
feature/voter-import-csv
bugfix/login-validation-error
refactor/extract-auth-service
docs/api-documentation
hotfix/payment-processing-crash
feature/123-add-analytics-dashboard

❌ Bad:
feature/new-stuff
bugfix/fix
feature/campaign_creation  (underscore instead of hyphen)
feature/Add New Campaign Creation Page  (spaces, capital letters)
```

---

## Workflow Overview

### 1. Start New Feature

```bash
# Update develop to latest
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/your-feature-name

# Push to remote (so others know you're working on this)
git push -u origin feature/your-feature-name
```

### 2. Develop & Commit

```bash
# Make changes, then commit
git add .
git commit -m "feat(campaign): add campaign creation form"

# Continue making changes and committing
git add src/components/CampaignForm.tsx
git commit -m "feat(campaign): add validation to campaign form"

# Push regularly to backup/share
git push origin feature/your-feature-name
```

### 3. Keep Updated with Develop

```bash
# Before creating PR, rebase on latest develop
git fetch origin
git rebase origin/develop

# If conflicts occur, resolve them
# Then continue rebase
git rebase --continue

# Force push to your branch (safe since only you use it)
git push --force-with-lease origin feature/your-feature-name
```

### 4. Create Pull Request

```bash
# Push final version
git push origin feature/your-feature-name
```

Then on GitHub:
1. Click "New Pull Request"
2. Set base to `develop` (not `main`!)
3. Fill in description
4. Request reviewers
5. Submit

### 5. Merge After Approval

```bash
# Option 1: Merge via GitHub UI (recommended)
# Click "Squash and merge" on GitHub

# Option 2: Merge locally
git checkout develop
git pull origin develop
git merge --squash feature/your-feature-name
git commit -m "Merge feature/your-feature-name"
git push origin develop

# Delete local branch
git branch -d feature/your-feature-name

# Delete remote branch
git push origin -d feature/your-feature-name
```

---

## Commit Message Format

### Structure

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type

- **feat**: New feature
- **fix**: Bug fix
- **refactor**: Code structure change (no behavior change)
- **perf**: Performance improvement
- **test**: Test additions/changes
- **docs**: Documentation changes
- **style**: Code formatting, semicolons, etc.
- **chore**: Build, dependencies, tooling
- **ci**: CI/CD configuration
- **revert**: Revert previous commit

### Scope

The module or component affected:

```
auth                    # Auth module
campaign                # Campaign module
content                 # Content module
login-form              # Specific component
button                  # Specific component
db-connection           # Specific concern
```

### Subject Line Rules

- Imperative mood: "add" not "adds" or "added"
- Don't capitalize first letter
- No period at end
- Max 50 characters

```
✅ "add password validation"
✅ "fix campaign deletion bug"
✅ "refactor service layer"

❌ "Added password validation" (capitalized)
❌ "add password validation." (period)
❌ "Adding password validation to the login form" (too long)
```

### Body

- Explain what and why, not how
- Each line max 72 characters
- Separate from subject with blank line
- Use bullet points for multiple changes

```
# Example with body
feat(auth): add password reset flow

- Add forgot-password endpoint POST /auth/forgot-password
- Add reset-password endpoint POST /auth/reset-password
- Add email service integration
- Add rate limiting to prevent abuse

The password reset flow allows users to securely reset
their password via email verification link. This adds
an important security feature for account recovery.
```

### Footer

Reference issues and breaking changes:

```
# Close related issue
Closes #123

# Multiple issues
Closes #123, #124

# Breaking change
BREAKING CHANGE: API response format changed from { data }
to { success, data, meta }
```

### Complete Examples

```
feat(campaign): add campaign deletion

- Add DELETE /api/v1/campaigns/:id endpoint
- Add cascading delete for campaign content
- Add confirmation dialog in UI
- Add tests for deletion flow

Closes #456

---

fix(auth): prevent token refresh loop

If token refresh returned an expired token, the application
would attempt to refresh indefinitely. Now validates the
refreshed token before using it.

The issue occurred when the refresh token itself had expired,
causing an infinite loop of refresh requests.

Closes #789

---

docs(readme): update setup instructions for Windows

Windows users were unable to follow the setup guide due to
Unix-specific commands. Added Windows-specific instructions
for PostgreSQL and Redis installation.

---

refactor(services): extract common validation logic

Moved duplicate validation code from AuthService, UserService,
and CampaignService into shared ValidationUtils. This reduces
code duplication and makes future validation changes easier.

No behavioral changes.

---

perf(database): add indexes to frequently queried columns

Added indexes to:
- User.email
- Campaign.userId
- Content.campaignId

This improves query performance for the most common queries.
Based on profiling, these 3 queries account for 60% of DB calls.

Reduces average query time by ~40% in benchmarks.

---

test(login): add comprehensive login form tests

Added 12 new test cases covering:
- Valid login flow
- Invalid email validation
- Invalid password validation
- API error handling
- Loading states
- Accessibility (keyboard navigation, ARIA labels)

Brings LoginForm to 95% coverage.
```

---

## Pull Request Process

### Before Creating PR

```bash
# 1. Run tests locally
npm test

# 2. Run linter
npm run lint

# 3. Build for production
npm run build

# 4. Check no uncommitted changes
git status

# 5. Rebase on latest develop
git fetch origin
git rebase origin/develop
git push --force-with-lease origin feature/your-feature-name
```

### PR Title & Description

**Title Format:**
```
[type] Brief description

✅ "[feat] Add campaign deletion"
✅ "[fix] Prevent infinite token refresh"
✅ "[docs] Update setup instructions"
```

**Description Template:**

```markdown
## What
Brief description of changes

## Why
Business reason or issue number (#123)

## How
Technical approach and implementation details

## Testing
How to test the changes:
1. Step 1
2. Step 2
3. Expected result

## Screenshots/Video (if UI changes)
Before: [description]
After: [description]

## Breaking Changes
None (or describe what changed)

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No console errors/warnings
- [ ] TypeScript compiles without errors
- [ ] Code follows style guide
- [ ] Tested in all browsers (if frontend)
```

### Code Review

**For Reviewers:**
- Check code quality and style
- Verify tests cover changes
- Look for edge cases
- Consider performance
- Check for security issues
- Verify backward compatibility

**Review Comments:**
- 👍 **Approved**: Ready to merge
- 💬 **Comment**: Non-blocking suggestion
- 🤔 **Question**: Need clarification
- ⚠️ **Change Requested**: Must fix before merge

### Addressing Feedback

```bash
# Make requested changes
git add .
git commit -m "chore: address review comments

- Fixed validation logic
- Added edge case test
- Updated documentation"

git push origin feature/your-feature-name
```

### Merging

**Only when:**
- ✅ All tests passing (CI/CD green)
- ✅ At least 1 approval from code review
- ✅ No conflicts with base branch
- ✅ Branch up-to-date with base

**Merge strategy:**
- Use "Squash and merge" for feature branches (cleaner history)
- Use "Rebase and merge" for release/hotfix branches
- Never use "Create a merge commit" (clutters history)

---

## Release Process

### Releasing to Staging

```bash
# 1. Ensure develop is up to date
git checkout develop
git pull origin develop

# 2. Create release branch
git checkout -b release/v1.2.0

# 3. Update version (package.json, etc.)
# Update CHANGELOG.md
git add .
git commit -m "chore: bump version to 1.2.0"

# 4. Push and create PR to staging
git push -u origin release/v1.2.0

# 5. On GitHub: Create PR to staging
# - Base: staging
# - Head: release/v1.2.0
# - Title: "Release v1.2.0"

# 6. After merge, deploy to staging
# (CI/CD automatically triggers deployment)
```

### Releasing to Production

```bash
# 1. Ensure staging branch has the release
git checkout staging
git pull origin staging

# 2. Create PR from staging to main
# Title: "Release v1.2.0 to production"
# Description: List of changes from this release

# 3. After approval and merge
# (CI/CD automatically triggers production deployment)

# 4. Back-merge to develop (if needed)
git checkout develop
git pull origin develop
git merge staging
git push origin develop

# 5. Create GitHub Release
# - Tag: v1.2.0
# - Release notes: Changelog summary
```

### Hotfix (Emergency Production Fix)

```bash
# 1. Create hotfix branch from main
git checkout main
git pull origin main
git checkout -b hotfix/critical-bug-fix

# 2. Make fix and commit
git add .
git commit -m "fix: critical issue with payments

This fix addresses a critical bug that was causing
payment failures for all users."

# 3. Push and create PR to main
git push -u origin hotfix/critical-bug-fix

# 4. Create PR to main with urgency label
# After merge, deploy to production immediately

# 5. Back-merge to develop
git checkout develop
git pull origin develop
git merge hotfix/critical-bug-fix
git push origin develop

# 6. Delete hotfix branch
git branch -d hotfix/critical-bug-fix
git push origin -d hotfix/critical-bug-fix
```

---

## Common Scenarios

### Scenario 1: Sync Your Branch with Latest Develop

```bash
git fetch origin
git rebase origin/develop
git push --force-with-lease origin feature/your-feature
```

### Scenario 2: Undo Last Commit (Not Pushed Yet)

```bash
git reset --soft HEAD~1
# Now edit and commit again
git add .
git commit -m "fixed commit message"
```

### Scenario 3: Undo Last Commit (Already Pushed)

```bash
git revert HEAD
# or force push (only if you're the only one on branch)
git reset --hard HEAD~1
git push --force-with-lease origin feature/your-feature
```

### Scenario 4: Squash Multiple Commits into One

```bash
# Last 3 commits
git rebase -i HEAD~3

# Change 'pick' to 'squash' for commits to squash
# Save and edit commit message
git push --force-with-lease origin feature/your-feature
```

### Scenario 5: Cherry-pick Specific Commits

```bash
# Get commit hash from another branch
git checkout your-branch
git log --oneline | head

# Cherry-pick specific commit
git checkout feature/your-feature
git cherry-pick abc123def456
```

### Scenario 6: Resolve Merge Conflicts

```bash
git rebase origin/develop

# Conflicts will be shown, edit files marked <<<<<<<
# After resolving:
git add .
git rebase --continue
git push --force-with-lease origin feature/your-feature
```

### Scenario 7: Rename Branch Locally & Remote

```bash
# Rename local branch
git branch -m old-name new-name

# Delete old remote branch
git push origin -d old-name

# Push new remote branch
git push -u origin new-name
```

---

## Best Practices Summary

### DO ✅

- Create feature branches from `develop`
- Use descriptive branch names with issue numbers
- Write meaningful commit messages
- Push regularly to backup changes
- Keep commits atomic (one logical change per commit)
- Rebase before creating PR (keep history clean)
- Write comprehensive PR descriptions
- Request code review
- Squash commits when merging
- Use protected branches for main, release, develop

### DON'T ❌

- Commit directly to main/develop/release
- Use generic branch names like "fix" or "update"
- Mix multiple unrelated changes in one commit
- Force push to shared branches (only squash+merge)
- Ignore CI/CD failures
- Merge with conflicts unresolved
- Commit secrets or sensitive data
- Use `git push -f` instead of `--force-with-lease`
- Merge own PR without review (except emergencies)

---

## References

- GitHub Docs: https://docs.github.com/
- Git Docs: https://git-scm.com/doc
- Git Flow: https://nvie.com/posts/a-successful-git-branching-model/
- Conventional Commits: https://www.conventionalcommits.org/
