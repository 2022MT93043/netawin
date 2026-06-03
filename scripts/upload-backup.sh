#!/bin/bash
# Upload backup to S3
# Usage: ./upload-backup.sh [backup_file] [bucket]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

BACKUP_FILE=${1:-backup-latest.sql.gz}
BUCKET=${S3_BACKUP_BUCKET:-netawin-backups}
REGION=${AWS_REGION:-us-east-1}
BACKUP_DIR="./backups"

echo -e "${BLUE}=== Uploading Backup to S3 ===${NC}"
echo -e "${BLUE}File: ${BACKUP_FILE}${NC}"
echo -e "${BLUE}Bucket: ${BUCKET}${NC}"
echo ""

# Check if file exists
if [ ! -f "${BACKUP_DIR}/${BACKUP_FILE}" ]; then
    echo -e "${RED}Error: Backup file not found: ${BACKUP_DIR}/${BACKUP_FILE}${NC}"
    exit 1
fi

# Check AWS credentials
if [ -z "${AWS_ACCESS_KEY_ID:-}" ] || [ -z "${AWS_SECRET_ACCESS_KEY:-}" ]; then
    echo -e "${RED}Error: AWS credentials not configured${NC}"
    exit 1
fi

# Check if aws-cli is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}Error: aws-cli is not installed${NC}"
    exit 1
fi

# Upload to S3
echo -e "${BLUE}Uploading ${BACKUP_FILE} to s3://${BUCKET}/${BACKUP_FILE}${NC}"

aws s3 cp "${BACKUP_DIR}/${BACKUP_FILE}" "s3://${BUCKET}/${BACKUP_FILE}" \
    --region "$REGION" \
    --sse AES256 \
    --storage-class STANDARD_IA \
    --metadata "uploaded=$(date -u +'%Y-%m-%dT%H:%M:%SZ')"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backup uploaded successfully to S3${NC}"
    
    # Create metadata file
    echo -e "${BLUE}Creating backup metadata${NC}"
    cat > "${BACKUP_DIR}/backup_metadata.json" << EOF
{
  "filename": "${BACKUP_FILE}",
  "s3_bucket": "${BUCKET}",
  "uploaded_at": "$(date -u +'%Y-%m-%dT%H:%M:%SZ')",
  "file_size": "$(du -h "${BACKUP_DIR}/${BACKUP_FILE}" | cut -f1)",
  "region": "${REGION}"
}
EOF
    
    echo -e "${GREEN}✓ Backup uploaded and metadata created${NC}"
else
    echo -e "${RED}Error: Failed to upload backup to S3${NC}"
    exit 1
fi

# Verify upload
echo -e "${BLUE}Verifying upload...${NC}"
if aws s3 ls "s3://${BUCKET}/${BACKUP_FILE}" --region "$REGION" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Verification successful${NC}"
else
    echo -e "${RED}Error: Verification failed${NC}"
    exit 1
fi

echo -e "${GREEN}=== Upload Complete ===${NC}"

# Optional: Setup lifecycle policy for automatic cleanup
setup_lifecycle_policy() {
    echo -e "${BLUE}Setting up lifecycle policy for S3 bucket...${NC}"
    
    cat > /tmp/lifecycle.json << 'EOF'
{
  "Rules": [
    {
      "Id": "Delete old backups",
      "Status": "Enabled",
      "Filter": {
        "Prefix": "backup_"
      },
      "Expiration": {
        "Days": 90
      },
      "NoncurrentVersionExpiration": {
        "NoncurrentDays": 30
      }
    }
  ]
}
EOF
    
    aws s3api put-bucket-lifecycle-configuration \
        --bucket "$BUCKET" \
        --lifecycle-configuration file:///tmp/lifecycle.json \
        --region "$REGION" || echo -e "${YELLOW}Warning: Could not set lifecycle policy${NC}"
}

# Only set lifecycle policy if in production
if [ "${ENVIRONMENT:-staging}" = "production" ]; then
    setup_lifecycle_policy
fi
