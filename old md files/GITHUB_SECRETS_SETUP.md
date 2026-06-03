# GitHub Secrets Setup Guide

This guide explains how to configure GitHub repository secrets for the CI/CD pipeline to work correctly.

## What Are GitHub Secrets?

GitHub Secrets are encrypted environment variables stored at the repository level. They're:
- **Encrypted** in transit and at rest
- **Masked** in logs and UI
- **Available** only to GitHub Actions workflows
- **Per-repository** or organization-level

---

## Setup Instructions

### 1. Navigate to Repository Settings

1. Go to your GitHub repository
2. Click **Settings** (top menu)
3. In left sidebar, click **Secrets and variables** → **Actions**
4. You should see an empty list of secrets

### 2. Add Secrets

Click **New repository secret** for each secret below.

---

## Required Secrets by Environment

### Container Registry (GitHub)
Automatically provided by GitHub Actions, but can be customized.

```
Secret Name:     GITHUB_TOKEN
Value:           (Use default - automatically injected)
Description:     GitHub authentication token
Required:        ✅ Yes
Environment:     All
```

---

## AWS Secrets (for Backups)

### AWS Access Key
```
Secret Name:     AWS_ACCESS_KEY_ID
Value:           Your AWS access key (from IAM user)
Description:     AWS access key for S3 backup uploads
Required:        ✅ Yes
Environment:     Production, Staging
```

**Generate AWS Access Key**:
1. Go to AWS Console → IAM
2. Click Users → Select your user
3. Click Security credentials tab
4. Click "Create access key"
5. Save the access key ID and secret key

**IAM Policy Required**:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket",
        "s3:PutBucketLifecycleConfiguration"
      ],
      "Resource": [
        "arn:aws:s3:::netawin-backups",
        "arn:aws:s3:::netawin-backups/*"
      ]
    }
  ]
}
```

### AWS Secret Access Key
```
Secret Name:     AWS_SECRET_ACCESS_KEY
Value:           Your AWS secret access key
Description:     AWS secret key for S3 backup uploads
Required:        ✅ Yes (paired with AWS_ACCESS_KEY_ID)
Environment:     Production, Staging
```

### AWS Region
```
Secret Name:     AWS_REGION
Value:           us-east-1  (or your region)
Description:     AWS region for backup bucket
Required:        ✅ Yes
Environment:     Production, Staging
```

### S3 Backup Bucket
```
Secret Name:     S3_BACKUP_BUCKET
Value:           netawin-backups
Description:     S3 bucket name for database backups
Required:        ✅ Yes
Environment:     Production
```

---

## Staging Deployment Secrets

### SSH Deploy Key (Staging)
```
Secret Name:     STAGING_DEPLOY_KEY
Value:           -----BEGIN RSA PRIVATE KEY----- ... -----END RSA PRIVATE KEY-----
Description:     SSH private key for staging deployment user
Required:        ✅ Yes
Environment:     Staging
```

**Generate SSH Key**:
```bash
# On your local machine
ssh-keygen -t rsa -b 4096 -f staging_deploy_key -N ""

# Display the private key (copy to secret)
cat staging_deploy_key

# Add public key to staging server
cat staging_deploy_key.pub
# Paste into ~/.ssh/authorized_keys on deploy user
```

### Staging Deploy User
```
Secret Name:     STAGING_DEPLOY_USER
Value:           deploy  (or your username)
Description:     SSH user for staging deployment
Required:        ✅ Yes
Environment:     Staging
```

### Staging Backend Host
```
Secret Name:     STAGING_BACKEND_HOST
Value:           staging-api.netawin.com  (or IP/hostname)
Description:     Staging backend server hostname/IP
Required:        ✅ Yes
Environment:     Staging
```

### Staging Frontend Host
```
Secret Name:     STAGING_FRONTEND_HOST
Value:           staging.netawin.com  (or IP/hostname)
Description:     Staging frontend server hostname/IP
Required:        ✅ Yes
Environment:     Staging
```

### Staging API Base URL
```
Secret Name:     STAGING_API_BASE_URL
Value:           http://staging-api.netawin.com/api/v1
Description:     Backend API URL for frontend Docker build
Required:        ✅ Yes
Environment:     Staging
```

### Staging Sentry DSN
```
Secret Name:     STAGING_SENTRY_DSN
Value:           https://[key]@sentry.io/[project-id]
Description:     Sentry DSN for staging error tracking
Required:        ❌ No (optional)
Environment:     Staging
```

---

## Production Deployment Secrets

### SSH Deploy Key (Production)
```
Secret Name:     PROD_DEPLOY_KEY
Value:           -----BEGIN RSA PRIVATE KEY----- ... -----END RSA PRIVATE KEY-----
Description:     SSH private key for production deployment user
Required:        ✅ Yes
Environment:     Production
```

### Production Deploy User
```
Secret Name:     PROD_DEPLOY_USER
Value:           deploy  (or your username)
Description:     SSH user for production deployment
Required:        ✅ Yes
Environment:     Production
```

### Production Backend Host
```
Secret Name:     PROD_BACKEND_HOST
Value:           api.netawin.com  (or IP/hostname)
Description:     Production backend server hostname/IP
Required:        ✅ Yes
Environment:     Production
```

### Production Frontend Host
```
Secret Name:     PROD_FRONTEND_HOST
Value:           netawin.com  (or IP/hostname)
Description:     Production frontend server hostname/IP
Required:        ✅ Yes
Environment:     Production
```

### Production API Base URL
```
Secret Name:     PROD_API_BASE_URL
Value:           https://api.netawin.com/api/v1
Description:     Backend API URL for frontend Docker build
Required:        ✅ Yes
Environment:     Production
```

### Production Sentry DSN
```
Secret Name:     PROD_SENTRY_DSN
Value:           https://[key]@sentry.io/[project-id]
Description:     Sentry DSN for production error tracking
Required:        ✅ Yes
Environment:     Production
```

### Production Database Host
```
Secret Name:     PROD_DB_HOST
Value:           your-rds-endpoint.amazonaws.com
Description:     Production database hostname
Required:        ✅ Yes
Environment:     Production
```

### Production Database Port
```
Secret Name:     PROD_DB_PORT
Value:           5432
Description:     Production database port
Required:        ✅ Yes
Environment:     Production
```

### Production Database Name
```
Secret Name:     PROD_DB_NAME
Value:           netawin_prod
Description:     Production database name
Required:        ✅ Yes
Environment:     Production
```

### Production Database User
```
Secret Name:     PROD_DB_USER
Value:           netawin_user
Description:     Production database user
Required:        ✅ Yes
Environment:     Production
```

### Production Database Password
```
Secret Name:     PROD_DB_PASSWORD
Value:           [Strong random password]
Description:     Production database password
Required:        ✅ Yes
Environment:     Production
```

---

## Notification Secrets

### Slack Webhook URL
```
Secret Name:     SLACK_WEBHOOK_URL
Value:           https://hooks.slack.com/services/[YOUR_WEBHOOK_URL]
Description:     Slack webhook for deployment notifications
Required:        ❌ No (optional but recommended)
Environment:     All
```

**Setup Instructions**:
1. Go to your Slack workspace
2. Create a new Incoming Webhook for #deployments channel
3. Copy the webhook URL
4. Paste into this secret

---

## Code Quality Secrets (Optional)

### Codecov Token
```
Secret Name:     CODECOV_TOKEN
Value:           [Your Codecov token]
Description:     Codecov.io token for coverage tracking
Required:        ❌ No (optional)
Environment:     All
```

### SonarQube Token
```
Secret Name:     SONAR_TOKEN
Value:           [Your SonarQube token]
Description:     SonarQube token for code quality scanning
Required:        ❌ No (optional)
Environment:     All
```

### SonarQube Host URL
```
Secret Name:     SONAR_HOST_URL
Value:           https://sonarqube.example.com
Description:     SonarQube server URL
Required:        ❌ No (only if using SonarQube)
Environment:     All
```

---

## SSH Key Setup Guide

### Generate SSH Key for Deployment

```bash
# 1. Generate key pair
ssh-keygen -t rsa -b 4096 -f deployment_key -N ""

# 2. Display private key (copy to GitHub secret)
cat deployment_key

# 3. Display public key (add to server)
cat deployment_key.pub
```

### Add Public Key to Server

```bash
# On the deployment server as deploy user

# 1. Create .ssh directory if needed
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# 2. Add public key
echo "ssh-rsa AAAA... deploy@github" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# 3. Verify SSH access (from GitHub Actions runner)
ssh -i deployment_key deploy@your-server "echo 'SSH works!'"
```

### Format SSH Key for GitHub Secret

GitHub expects the private key in PEM format with newlines preserved:

```bash
# View the key (copy everything including headers)
cat deployment_key
```

The output should look like:
```
-----BEGIN RSA PRIVATE KEY-----
AAAA...
[middle lines]
...BBBB
-----END RSA PRIVATE KEY-----
```

Paste this entire text (including the BEGIN/END lines) into the GitHub secret.

---

## Security Best Practices

### Do's ✅
- [ ] Use unique, strong secrets for each environment
- [ ] Rotate secrets every 90 days
- [ ] Use SSH keys instead of passwords when possible
- [ ] Limit permissions with IAM policies
- [ ] Audit secret access in GitHub logs
- [ ] Use separate AWS accounts for prod/staging

### Don'ts ❌
- [ ] Never commit secrets to git
- [ ] Never share secrets via email or chat
- [ ] Never use the same secret across environments
- [ ] Never use real API keys in examples
- [ ] Never log secrets in CI output
- [ ] Never share access with untrusted users

---

## Testing Secrets

### Test AWS Credentials
```bash
# In GitHub Actions workflow
aws s3 ls --region $AWS_REGION
```

### Test SSH Key
```bash
# In GitHub Actions workflow
ssh -i ~/.ssh/deploy_key -o StrictHostKeyChecking=no \
  $DEPLOY_USER@$DEPLOY_HOST "echo 'Connection successful'"
```

### Test Slack Webhook
```bash
curl -X POST $SLACK_WEBHOOK_URL \
  -H 'Content-Type: application/json' \
  -d '{"text": "Test message"}'
```

---

## Troubleshooting

### Secret Not Found in Workflow
**Problem**: `Error: Undefined secret name`

**Solution**:
1. Check secret name spelling (case-sensitive)
2. Verify secret is in correct repository
3. Check branch has access to secret
4. Refresh page and try again

### SSH Key Permission Denied
**Problem**: `Permission denied (publickey)`

**Solution**:
1. Verify public key added to `~/.ssh/authorized_keys`
2. Check file permissions: `chmod 600 authorized_keys`
3. Check directory permissions: `chmod 700 ~/.ssh`
4. Verify SSH key format (BEGIN/END lines present)

### AWS Access Denied
**Problem**: `An error occurred (AccessDenied)`

**Solution**:
1. Verify AWS access key is active
2. Check IAM policy allows S3 operations
3. Verify bucket name is correct
4. Check AWS region is set

### Slack Notification Not Sent
**Problem**: Workflow succeeds but Slack message doesn't appear

**Solution**:
1. Verify webhook URL is correct
2. Check channel name in webhook config
3. Verify Slack app has message permissions
4. Check workflow logs for curl errors

---

## Secret Rotation Schedule

### Quarterly (Every 3 months)
- [ ] AWS credentials
- [ ] SSH deploy keys
- [ ] Database passwords
- [ ] API keys

### Annually (Every 12 months)
- [ ] Review all secrets
- [ ] Update unused secrets
- [ ] Audit access patterns
- [ ] Test disaster recovery

---

## Audit & Monitoring

### GitHub Secret Audit Trail
1. Go to Settings → Security log
2. Filter by event type: `secret_` events
3. Review who accessed secrets when

### AWS CloudTrail (for AWS secrets)
1. Enable CloudTrail in AWS Console
2. Set S3 bucket for logs
3. Monitor `PutObject`, `GetObject` actions

### Access Control
- Only repository admins can view/edit secrets
- Use GITHUB_TOKEN for public repositories
- Document who has access and why

---

## Summary Checklist

### Before Running CI/CD

- [ ] GitHub Container Registry secrets configured
- [ ] AWS secrets added (Access Key, Secret Key, Region, Bucket)
- [ ] Staging SSH key and hosts configured
- [ ] Production SSH key and hosts configured
- [ ] Production database credentials added
- [ ] Slack webhook configured (optional but recommended)
- [ ] All secrets tested in sandbox environment
- [ ] SSH keys properly formatted with headers
- [ ] IAM policies restrict access appropriately
- [ ] Team members trained on secret management

### After Configuration

- [ ] Run test workflow
- [ ] Verify CI passes
- [ ] Verify staging deployment works
- [ ] Perform rollback test
- [ ] Document any customizations
- [ ] Schedule quarterly secret rotation

---

