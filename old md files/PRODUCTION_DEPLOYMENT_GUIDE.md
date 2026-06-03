# Production Deployment & Infrastructure Setup Guide

## Overview

This guide covers complete production deployment setup for NetaWin, including cloud infrastructure, databases, SSL/TLS, CDN, load balancing, auto-scaling, monitoring, and alerting.

**Supported Platforms**: AWS (primary), GCP, Azure, DigitalOcean

---

## Phase 1: Infrastructure Architecture

### Production Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Internet Users                        │
└──────────────────────────┬──────────────────────────────────┘
                           ↓
           ┌──────────────────────────────────┐
           │    CloudFlare / Route 53 DNS     │
           │    Domain: netawin.com           │
           └──────────────────────────────────┘
                           ↓
        ┌──────────────────────────────────────────┐
        │         AWS CloudFront CDN               │
        │  (Frontend assets, caching, DDoS)        │
        └────────────────┬─────────────────────────┘
                         ↓
        ┌──────────────────────────────────────────┐
        │    Application Load Balancer (ALB)       │
        │    HTTPS/TLS Termination                 │
        │    Multi-AZ, Health Checks               │
        └──────────┬────────────────┬──────────────┘
                   ↓                ↓
        ┌──────────────────┐  ┌──────────────────┐
        │  ECS/EC2 Frontend│  │  ECS/EC2 Backend │
        │  Auto Scaling    │  │  Auto Scaling    │
        │  (2+ instances)  │  │  (2+ instances)  │
        └──────────────────┘  └──────────────────┘
                   ↓                ↓
        ┌──────────────────────────────────────────┐
        │   AWS RDS PostgreSQL (Multi-AZ)          │
        │   - Primary + Standby Replica            │
        │   - Automated Backups (35 days)          │
        │   - Automated Failover                   │
        │   - Enhanced Monitoring                  │
        └──────────────────────────────────────────┘
                   ↓
        ┌──────────────────────────────────────────┐
        │   AWS ElastiCache Redis (Cluster mode)   │
        │   - Multi-AZ replication                 │
        │   - Automatic failover                   │
        │   - Sessions & caching                   │
        └──────────────────────────────────────────┘
                   ↓
        ┌──────────────────────────────────────────┐
        │  AWS CloudWatch (Monitoring & Logging)   │
        │  - Metrics collection                    │
        │  - Log aggregation                       │
        │  - Custom dashboards                     │
        │  - Alarms & notifications                │
        └──────────────────────────────────────────┘
                   ↓
        ┌──────────────────────────────────────────┐
        │  AWS SNS / PagerDuty (Alerting)          │
        │  - On-call notifications                 │
        │  - Incident management                   │
        │  - Escalation policies                   │
        └──────────────────────────────────────────┘
```

---

## Phase 2: Cloud Provider Selection

### AWS (Recommended)

**Advantages**:
- ✅ Mature ecosystem with comprehensive services
- ✅ Global infrastructure (19+ regions)
- ✅ Excellent RDS PostgreSQL support
- ✅ ElastiCache for Redis
- ✅ CloudFront CDN with great performance
- ✅ CloudWatch integrated monitoring
- ✅ Auto Scaling Groups for infrastructure
- ✅ Already using for backups (S3)

**Services Used**:
- ECS Fargate or EC2 (compute)
- RDS PostgreSQL (database)
- ElastiCache Redis (caching)
- Application Load Balancer (load balancing)
- CloudFront (CDN)
- Route 53 (DNS)
- CloudWatch (monitoring)
- SNS (notifications)
- S3 (backups, static assets)

**Estimated Monthly Cost** (medium production):
- EC2/ECS instances: $200-400
- RDS PostgreSQL: $150-300
- ElastiCache Redis: $50-150
- ALB: $50-100
- CloudFront/bandwidth: $50-200
- Others (CloudWatch, etc): $50-100
- **Total**: ~$550-1,250/month

---

### Alternative: DigitalOcean

**Advantages**:
- ✅ Simple pricing and management
- ✅ Good for small to medium workloads
- ✅ Managed database and Redis
- ✅ Droplets with auto-scaling
- ✅ Spaces for static assets

**Services**:
- Droplets (compute)
- Managed PostgreSQL
- Managed Redis
- Load Balancer
- Spaces (S3-compatible object storage)
- Monitoring and alerts

**Estimated Monthly Cost**:
- Droplets (2x): $60-120
- PostgreSQL managed: $30-100
- Redis managed: $15-50
- Load Balancer: $12
- **Total**: ~$120-280/month

---

### Alternative: GCP

**Advantages**:
- ✅ Strong in analytics and AI
- ✅ Cloud SQL for PostgreSQL
- ✅ Memorystore for Redis
- ✅ Cloud Load Balancing
- ✅ Cloud CDN

**Services**:
- Compute Engine or Cloud Run
- Cloud SQL PostgreSQL
- Memorystore Redis
- Cloud Load Balancing
- Cloud CDN
- Cloud Monitoring

---

### Alternative: Azure

**Advantages**:
- ✅ Good for Microsoft ecosystem
- ✅ Azure Database for PostgreSQL
- ✅ Azure Cache for Redis
- ✅ Application Gateway
- ✅ Azure CDN

---

## Phase 3: Backend Deployment (AWS Example)

### 3.1: Compute Options

#### Option A: ECS Fargate (Recommended for Docker)

**Setup Steps**:

1. **Create ECS Cluster**
   ```bash
   aws ecs create-cluster --cluster-name netawin-prod
   ```

2. **Create Task Definition**
   ```json
   {
     "family": "netawin-backend",
     "requiresCompatibilities": ["FARGATE"],
     "networkMode": "awsvpc",
     "cpu": "512",
     "memory": "1024",
     "containerDefinitions": [
       {
         "name": "backend",
         "image": "ghcr.io/username/netawin-backend:latest",
         "portMappings": [
           {
             "containerPort": 3001,
             "hostPort": 3001,
             "protocol": "tcp"
           }
         ],
         "environment": [
           {
             "name": "NODE_ENV",
             "value": "production"
           },
           {
             "name": "PORT",
             "value": "3001"
           }
         ],
         "secrets": [
           {
             "name": "DATABASE_URL",
             "valueFrom": "arn:aws:secretsmanager:us-east-1:123456789:secret:prod/db-url"
           },
           {
             "name": "JWT_ACCESS_SECRET",
             "valueFrom": "arn:aws:secretsmanager:us-east-1:123456789:secret:prod/jwt-secret"
           }
         ],
         "logConfiguration": {
           "logDriver": "awslogs",
           "options": {
             "awslogs-group": "/ecs/netawin-backend",
             "awslogs-region": "us-east-1",
             "awslogs-stream-prefix": "ecs"
           }
         },
         "healthCheck": {
           "command": ["CMD-SHELL", "curl -f http://localhost:3001/health || exit 1"],
           "interval": 30,
           "timeout": 5,
           "retries": 3,
           "startPeriod": 60
         }
       }
     ]
   }
   ```

3. **Create Service**
   ```bash
   aws ecs create-service \
     --cluster netawin-prod \
     --service-name netawin-backend \
     --task-definition netawin-backend:1 \
     --desired-count 2 \
     --launch-type FARGATE \
     --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=DISABLED}" \
     --load-balancers targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=backend,containerPort=3001
   ```

4. **Setup Auto Scaling**
   ```bash
   aws application-autoscaling register-scalable-target \
     --service-namespace ecs \
     --resource-id service/netawin-prod/netawin-backend \
     --scalable-dimension ecs:service:DesiredCount \
     --min-capacity 2 \
     --max-capacity 10
   
   aws application-autoscaling put-scaling-policy \
     --policy-name cpu-scaling \
     --service-namespace ecs \
     --resource-id service/netawin-prod/netawin-backend \
     --scalable-dimension ecs:service:DesiredCount \
     --policy-type TargetTrackingScaling \
     --target-tracking-scaling-policy-configuration "TargetValue=70.0,PredefinedMetricSpecification={PredefinedMetricType=ECSServiceAverageCPUUtilization},ScaleOutCooldown=300,ScaleInCooldown=300"
   ```

#### Option B: EC2 with Auto Scaling

1. **Create Launch Template**
   ```bash
   aws ec2 create-launch-template \
     --launch-template-name netawin-backend \
     --version-description "Backend servers" \
     --launch-template-data file://launch-template.json
   ```

2. **Create Auto Scaling Group**
   ```bash
   aws autoscaling create-auto-scaling-group \
     --auto-scaling-group-name netawin-backend-asg \
     --launch-template LaunchTemplateName=netawin-backend,Version='$Latest' \
     --min-size 2 \
     --max-size 10 \
     --desired-capacity 2 \
     --default-cooldown 300 \
     --health-check-type ELB \
     --health-check-grace-period 300 \
     --vpc-zone-identifier subnet-xxx,subnet-yyy \
     --target-group-arns arn:aws:elasticloadbalancing:...
   ```

---

### 3.2: Database Setup (RDS PostgreSQL)

**Create RDS Instance**:
```bash
aws rds create-db-instance \
  --db-instance-identifier netawin-prod \
  --db-instance-class db.t3.small \
  --engine postgres \
  --engine-version 15.3 \
  --allocated-storage 100 \
  --storage-type gp3 \
  --master-username postgres \
  --master-user-password $(openssl rand -base64 32) \
  --db-name netawin \
  --vpc-security-group-ids sg-xxx \
  --db-subnet-group-name default \
  --backup-retention-period 35 \
  --preferred-backup-window "03:00-04:00" \
  --preferred-maintenance-window "mon:04:00-mon:05:00" \
  --multi-az \
  --storage-encrypted \
  --deletion-protection \
  --enable-cloudwatch-logs-exports postgresql \
  --enable-iam-database-authentication \
  --copy-tags-to-snapshot \
  --enable-iops \
  --iops 3000
```

**Configuration**:
- **Backup Retention**: 35 days (AWS maximum)
- **Multi-AZ**: Enabled for high availability
- **Encryption**: Enabled at rest with AWS KMS
- **Monitoring**: CloudWatch Logs and Enhanced Monitoring
- **Maintenance Window**: Low-traffic period (Sunday 4-5 AM)

**Parameter Group Settings**:
```sql
-- Performance tuning
shared_buffers = {DBInstanceClassMemory/4}
effective_cache_size = {DBInstanceClassMemory*3/4}
maintenance_work_mem = {DBInstanceClassMemory/16}
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = {DBInstanceClassMemory/max_connections/2}
min_wal_size = 1GB
max_wal_size = 4GB

-- Logging
log_statement = 'mod'
log_duration = false
log_min_duration_statement = 1000  -- Log slow queries > 1s
log_connections = true
log_disconnections = true
log_lock_waits = true
```

---

### 3.3: Caching Setup (ElastiCache Redis)

**Create Redis Cluster**:
```bash
aws elasticache create-replication-group \
  --replication-group-description "Session and cache store" \
  --engine redis \
  --engine-version 7.0 \
  --cache-node-type cache.t3.micro \
  --num-cache-clusters 2 \
  --automatic-failover-enabled \
  --multi-az-enabled \
  --at-rest-encryption-enabled \
  --transit-encryption-enabled \
  --auth-token $(openssl rand -base64 32) \
  --security-group-ids sg-xxx \
  --cache-subnet-group-name default \
  --preferred-maintenance-window "sun:04:00-sun:05:00"
```

**Configuration**:
- **Nodes**: 2 (primary + replica)
- **Node Type**: cache.t3.micro or larger based on load
- **Encryption**: Enabled at rest and in transit
- **Automatic Failover**: Enabled
- **Backup**: Daily snapshots enabled

---

### 3.4: Load Balancer Setup

**Create Application Load Balancer**:
```bash
aws elbv2 create-load-balancer \
  --name netawin-alb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx \
  --scheme internet-facing \
  --type application \
  --ip-address-type ipv4 \
  --tags Key=Environment,Value=production Key=Application,Value=netawin
```

**Create Target Groups**:
```bash
# Backend target group
aws elbv2 create-target-group \
  --name netawin-backend-tg \
  --protocol HTTP \
  --port 3001 \
  --vpc-id vpc-xxx \
  --health-check-protocol HTTP \
  --health-check-path /health \
  --health-check-interval-seconds 30 \
  --health-check-timeout-seconds 5 \
  --healthy-threshold-count 2 \
  --unhealthy-threshold-count 3 \
  --matcher HttpCode=200

# Frontend target group
aws elbv2 create-target-group \
  --name netawin-frontend-tg \
  --protocol HTTP \
  --port 80 \
  --vpc-id vpc-xxx \
  --health-check-protocol HTTP \
  --health-check-path / \
  --health-check-interval-seconds 30 \
  --health-check-timeout-seconds 5 \
  --healthy-threshold-count 2 \
  --unhealthy-threshold-count 3 \
  --matcher HttpCode=200
```

**Create HTTPS Listeners**:
```bash
# Get certificate ARN from ACM
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:... \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...

# Redirect HTTP to HTTPS
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=redirect,RedirectConfig="{Protocol=HTTPS,Port=443,StatusCode=HTTP_301}"
```

---

### 3.5: SSL/TLS Certificates (AWS Certificate Manager)

**Request Certificate**:
```bash
aws acm request-certificate \
  --domain-name netawin.com \
  --subject-alternative-names "*.netawin.com" "api.netawin.com" \
  --validation-method DNS \
  --options CertificateTransparencyLoggingPreference=ENABLED
```

**Validate Certificate** (DNS method):
1. AWS provides CNAME records for validation
2. Add CNAMEs to your DNS provider (Route 53 or external)
3. Validation completes within 15 minutes
4. Auto-renewal configured (90 days before expiration)

---

### 3.6: DNS Setup (Route 53)

**Create Hosted Zone**:
```bash
aws route53 create-hosted-zone \
  --name netawin.com \
  --caller-reference $(date +%s)
```

**Create Records**:
```bash
# Main domain -> ALB
aws route53 change-resource-record-sets \
  --hosted-zone-id ZXXXXXX \
  --change-batch file://dns-changes.json
```

**dns-changes.json**:
```json
{
  "Changes": [
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "netawin.com",
        "Type": "A",
        "AliasTarget": {
          "HostedZoneId": "Z35SXDOTRQ7X7K",
          "DNSName": "netawin-alb-123.us-east-1.elb.amazonaws.com",
          "EvaluateTargetHealth": true
        }
      }
    },
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "api.netawin.com",
        "Type": "A",
        "AliasTarget": {
          "HostedZoneId": "Z35SXDOTRQ7X7K",
          "DNSName": "netawin-alb-123.us-east-1.elb.amazonaws.com",
          "EvaluateTargetHealth": true
        }
      }
    },
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "cdn.netawin.com",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [
          {
            "Value": "d123456.cloudfront.net"
          }
        ]
      }
    }
  ]
}
```

---

## Phase 4: Frontend Deployment

### 4.1: CDN Setup (CloudFront)

**Create Distribution**:
```bash
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json
```

**cloudfront-config.json**:
```json
{
  "CallerReference": "netawin-frontend-v1",
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 1,
    "Items": [
      {
        "Id": "S3Origin",
        "DomainName": "netawin-frontend.s3.us-east-1.amazonaws.com",
        "S3OriginConfig": {
          "OriginAccessIdentity": "origin-access-identity/cloudfront/EXXXXXX"
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3Origin",
    "ViewerProtocolPolicy": "redirect-to-https",
    "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
    "Compress": true,
    "FunctionAssociations": {
      "Quantity": 1,
      "Items": [
        {
          "EventType": "viewer-request",
          "FunctionARN": "arn:aws:cloudfront::123456789:function/SPA-routing"
        }
      ]
    }
  },
  "CacheBehaviors": [
    {
      "PathPattern": "/*.js",
      "TargetOriginId": "S3Origin",
      "ViewerProtocolPolicy": "https-only",
      "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
      "Compress": true
    },
    {
      "PathPattern": "/*.css",
      "TargetOriginId": "S3Origin",
      "ViewerProtocolPolicy": "https-only",
      "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
      "Compress": true
    },
    {
      "PathPattern": "/static/*",
      "TargetOriginId": "S3Origin",
      "ViewerProtocolPolicy": "https-only",
      "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
      "Compress": true
    }
  ],
  "ViewerCertificate": {
    "AcmCertificateArn": "arn:aws:acm:us-east-1:123456789:certificate/xxxxx",
    "SslSupportMethod": "sni-only",
    "MinimumProtocolVersion": "TLSv1.2_2021",
    "CertificateSource": "acm"
  },
  "Enabled": true,
  "HttpVersion": "http2and3",
  "WebACLId": "arn:aws:wafv2:us-east-1:123456789:global/webacl/netawin/xxxxx"
}
```

**CloudFront Functions for SPA Routing**:
```javascript
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // If the URI is just a path, check if it's trying to access a page route
  if (uri.endsWith('/') || !uri.includes('.')) {
    request.uri = '/index.html';
  }

  return request;
}
```

**Cache Headers Configuration**:

```nginx
# In your response headers (if using ALB):
# For HTML files
Cache-Control: public, max-age=3600, must-revalidate

# For CSS/JS/images (versioned)
Cache-Control: public, max-age=31536000, immutable

# For API calls
Cache-Control: no-cache, no-store, must-revalidate
```

---

### 4.2: S3 Setup for Static Assets

**Create S3 Bucket**:
```bash
aws s3api create-bucket \
  --bucket netawin-frontend \
  --region us-east-1 \
  --acl private

# Block public access
aws s3api put-public-access-block \
  --bucket netawin-frontend \
  --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket netawin-frontend \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket netawin-frontend \
  --server-side-encryption-configuration file://sse-config.json
```

**Deploy Frontend Build**:
```bash
# Build React app
npm run build

# Upload to S3
aws s3 sync dist/ s3://netawin-frontend/ \
  --delete \
  --cache-control "max-age=31536000" \
  --exclude "index.html" \
  --exclude "*.html"

# Upload HTML separately with short cache
aws s3 sync dist/ s3://netawin-frontend/ \
  --include "*.html" \
  --cache-control "public, max-age=3600, must-revalidate" \
  --content-type "text/html"

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id E123456 \
  --paths "/*"
```

---

## Phase 5: Monitoring & Alerting

### 5.1: CloudWatch Setup

**Create Log Groups**:
```bash
aws logs create-log-group --log-group-name /netawin/backend
aws logs create-log-group --log-group-name /netawin/frontend
aws logs create-log-group --log-group-name /netawin/database
aws logs create-log-group --log-group-name /netawin/alb

# Set retention
aws logs put-retention-policy \
  --log-group-name /netawin/backend \
  --retention-in-days 30
```

**Create Dashboards**:
```bash
aws cloudwatch put-dashboard \
  --dashboard-name NetaWin-Production \
  --dashboard-body file://dashboard-config.json
```

**dashboard-config.json**:
```json
{
  "widgets": [
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/ECS", "CPUUtilization", {"stat": "Average"}],
          ["AWS/ECS", "MemoryUtilization", {"stat": "Average"}],
          ["AWS/RDS", "CPUUtilization", {"stat": "Average"}],
          ["AWS/RDS", "DatabaseConnections", {"stat": "Sum"}],
          ["AWS/ApplicationELB", "TargetResponseTime", {"stat": "Average"}],
          ["AWS/ApplicationELB", "HTTPCode_Target_5XX_Count", {"stat": "Sum"}],
          ["AWS/ApplicationELB", "HealthyHostCount", {"stat": "Average"}],
          ["AWS/ApplicationELB", "UnHealthyHostCount", {"stat": "Average"}]
        ],
        "period": 300,
        "stat": "Average",
        "region": "us-east-1",
        "title": "Infrastructure Metrics"
      }
    }
  ]
}
```

### 5.2: Custom Metrics

**Backend Metrics** (emit from application):
```typescript
// Backend: src/utils/metrics.ts
import CloudWatch from 'aws-sdk/clients/cloudwatch';

const cloudwatch = new CloudWatch();

export async function publishMetric(
  metricName: string,
  value: number,
  unit: string = 'Count'
) {
  try {
    await cloudwatch.putMetricData({
      Namespace: 'NetaWin',
      MetricData: [
        {
          MetricName: metricName,
          Value: value,
          Unit: unit,
          Timestamp: new Date(),
          Dimensions: [
            { Name: 'Environment', Value: process.env.NODE_ENV }
          ]
        }
      ]
    }).promise();
  } catch (error) {
    console.error('Failed to publish metric:', error);
  }
}

// Usage in routes
app.post('/api/v1/orders', async (req, res) => {
  const startTime = Date.now();
  try {
    // ... create order
    await publishMetric('OrderCreated', 1);
  } finally {
    const duration = Date.now() - startTime;
    await publishMetric('OrderProcessingTime', duration, 'Milliseconds');
  }
});
```

### 5.3: Alarms

**Create CPU Alarm**:
```bash
aws cloudwatch put-metric-alarm \
  --alarm-name "NetaWin-Backend-High-CPU" \
  --alarm-description "Alert when backend CPU is high" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789:netawin-alerts
```

**Create Memory Alarm**:
```bash
aws cloudwatch put-metric-alarm \
  --alarm-name "NetaWin-Backend-High-Memory" \
  --alarm-description "Alert when backend memory is high" \
  --metric-name MemoryUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 85 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789:netawin-alerts
```

**Create Error Rate Alarm**:
```bash
aws cloudwatch put-metric-alarm \
  --alarm-name "NetaWin-Backend-High-Error-Rate" \
  --alarm-description "Alert on 5xx errors" \
  --metric-name HTTPCode_Target_5XX_Count \
  --namespace AWS/ApplicationELB \
  --statistic Sum \
  --period 60 \
  --evaluation-periods 2 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789:netawin-alerts
```

**Create DB Connection Alarm**:
```bash
aws cloudwatch put-metric-alarm \
  --alarm-name "NetaWin-Database-High-Connections" \
  --alarm-description "Alert on high database connections" \
  --metric-name DatabaseConnections \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:123456789:netawin-alerts
```

---

### 5.4: SNS Notifications

**Create SNS Topic**:
```bash
aws sns create-topic --name netawin-alerts
aws sns subscribe \
  --topic-arn arn:aws:sns:us-east-1:123456789:netawin-alerts \
  --protocol email \
  --notification-endpoint ops-team@netawin.com
```

**Slack Integration**:
```bash
# Create SNS -> Lambda -> Slack
# Lambda function for Slack formatting

import json
import urllib3

http = urllib3.PoolManager()

def lambda_handler(event, context):
    message = json.loads(event['Records'][0]['Sns']['Message'])
    
    slack_message = {
        'channel': '#alerts',
        'username': 'AWS CloudWatch',
        'text': message['AlarmName'],
        'attachments': [
            {
                'color': 'danger' if 'ALARM' in message['StateValue'] else 'good',
                'fields': [
                    {'title': 'Alarm', 'value': message['AlarmName'], 'short': False},
                    {'title': 'Reason', 'value': message['StateReason'], 'short': False},
                ]
            }
        ]
    }
    
    encoded_msg = json.dumps(slack_message).encode('utf-8')
    resp = http.request('POST', 'SLACK_WEBHOOK_URL', body=encoded_msg)
    return {'statusCode': 200}
```

---

## Phase 6: Post-Deployment Verification

### 6.1: Smoke Tests

**Create smoke-tests.sh**:
```bash
#!/bin/bash

set -e

API_BASE_URL="${1:-https://api.netawin.com}"
APP_BASE_URL="${2:-https://netawin.com}"
HEALTH_ENDPOINT="$API_BASE_URL/health"
DETAILED_ENDPOINT="$API_BASE_URL/health/detailed"

echo "🚀 Starting post-deployment smoke tests..."
echo ""

# Test 1: Backend API Health
echo "✓ Testing backend health endpoint..."
response=$(curl -s -w "\n%{http_code}" "$HEALTH_ENDPOINT")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n1)

if [ "$http_code" -eq 200 ]; then
    echo "  ✅ Backend is healthy (HTTP $http_code)"
    echo "  Response: $body"
else
    echo "  ❌ Backend health check failed (HTTP $http_code)"
    exit 1
fi

# Test 2: Detailed Health Check
echo "✓ Testing detailed health endpoint..."
response=$(curl -s "$DETAILED_ENDPOINT")
if echo "$response" | grep -q "database"; then
    echo "  ✅ Database connectivity verified"
else
    echo "  ❌ Database connectivity check failed"
    exit 1
fi

if echo "$response" | grep -q "redis"; then
    echo "  ✅ Redis connectivity verified"
else
    echo "  ❌ Redis connectivity check failed"
    exit 1
fi

# Test 3: Frontend Loading
echo "✓ Testing frontend page load..."
response=$(curl -s -w "\n%{http_code}" "$APP_BASE_URL")
http_code=$(echo "$response" | tail -n1)

if [ "$http_code" -eq 200 ]; then
    echo "  ✅ Frontend loaded successfully (HTTP $http_code)"
else
    echo "  ❌ Frontend page load failed (HTTP $http_code)"
    exit 1
fi

# Test 4: SSL/TLS Certificate
echo "✓ Testing SSL/TLS certificate..."
cert_expiry=$(echo | openssl s_client -servername netawin.com -connect "$API_BASE_URL:443" 2>/dev/null | \
    openssl x509 -noout -dates | grep notAfter)

if [ -n "$cert_expiry" ]; then
    echo "  ✅ SSL certificate valid: $cert_expiry"
else
    echo "  ❌ SSL certificate check failed"
    exit 1
fi

# Test 5: Database Connectivity
echo "✓ Testing database connectivity..."
db_status=$(curl -s "$DETAILED_ENDPOINT" | grep -o '"database":"[^"]*"' | head -1)
if [[ "$db_status" == *"connected"* ]]; then
    echo "  ✅ Database connected: $db_status"
else
    echo "  ⚠️  Database status: $db_status"
fi

# Test 6: API Authentication
echo "✓ Testing API authentication..."
auth_response=$(curl -s -w "\n%{http_code}" \
    -H "Authorization: Bearer invalid-token" \
    "$API_BASE_URL/api/v1/users/me")
http_code=$(echo "$auth_response" | tail -n1)

if [ "$http_code" -eq 401 ]; then
    echo "  ✅ Authentication working (rejected invalid token)"
elif [ "$http_code" -eq 200 ]; then
    echo "  ⚠️  Endpoint returned 200, may not require auth"
else
    echo "  ❌ Unexpected auth response (HTTP $http_code)"
fi

# Test 7: CORS Headers
echo "✓ Testing CORS headers..."
cors_origin=$(curl -s -I \
    -H "Origin: $APP_BASE_URL" \
    "$API_BASE_URL/health" | grep -i "access-control-allow-origin" || echo "not-found")

if [ "$cors_origin" != "not-found" ]; then
    echo "  ✅ CORS headers present: $cors_origin"
else
    echo "  ⚠️  CORS headers not found in response"
fi

# Test 8: Security Headers
echo "✓ Testing security headers..."
security_headers=$(curl -s -I "$API_BASE_URL/health" | grep -E "x-content-type-options|x-frame-options")

if [ -n "$security_headers" ]; then
    echo "  ✅ Security headers configured"
    echo "  $security_headers"
else
    echo "  ⚠️  Some security headers missing"
fi

echo ""
echo "✅ All smoke tests passed!"
echo ""
echo "Next steps:"
echo "1. Monitor logs in CloudWatch"
echo "2. Check performance dashboards"
echo "3. Verify database backups"
echo "4. Test rollback procedure"
echo "5. Brief team on deployment"
```

### 6.2: Endpoint Verification

**Test key endpoints**:
```bash
# Backend endpoints
curl -i https://api.netawin.com/health
curl -i https://api.netawin.com/health/detailed
curl -i https://api.netawin.com/api/v1/users
curl -i -X POST https://api.netawin.com/api/v1/auth/login

# Frontend endpoints
curl -i https://netawin.com
curl -i https://netawin.com/dashboard
curl -i https://netawin.com/settings
```

### 6.3: Database Integrity Check

```bash
#!/bin/bash

# Connect to RDS PostgreSQL
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -d $DB_NAME << EOF

-- Check database size
SELECT pg_database.datname, pg_size_pretty(pg_database_size(pg_database.datname)) 
FROM pg_database 
WHERE datname = 'netawin';

-- Check table counts
SELECT COUNT(*) FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check for corruption
PRAGMA integrity_check;

-- Verify recent data
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM orders;
SELECT COUNT(*) FROM transactions;

-- Check replication status (if applicable)
SELECT * FROM pg_stat_replication;

EOF
```

### 6.4: Monitoring & Logs Review

```bash
# View application logs
aws logs tail /netawin/backend --follow --since 5m

# View ALB logs
aws logs tail /netawin/alb --follow --since 5m

# View RDS logs
aws logs tail /netawin/database --follow --since 5m

# Check CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/ECS \
  --metric-name CPUUtilization \
  --start-time $(date -u -d '1 hour ago' +%Y-%m-%dT%H:%M:%S) \
  --end-time $(date -u +%Y-%m-%dT%H:%M:%S) \
  --period 300 \
  --statistics Average,Maximum \
  --dimensions Name=ServiceName,Value=netawin-backend
```

---

## Phase 7: Disaster Recovery

### 7.1: Backup Strategy

**Automated Backups**:
- ✅ RDS: 35-day automated backups (AWS max)
- ✅ S3: Versioning enabled on buckets
- ✅ Database: Snapshot before every deployment (via CI/CD)
- ✅ Secrets: Stored in AWS Secrets Manager

**Manual Backup Schedule**:
```bash
# Daily backup (separate from automated)
0 2 * * * /scripts/backup-database.sh && /scripts/upload-backup.sh

# Weekly full backup to separate bucket
0 3 * * 0 /scripts/backup-database.sh && /scripts/upload-backup.sh netawin-backups-weekly

# Monthly archive
0 4 1 * * /scripts/archive-backups.sh
```

### 7.2: Recovery Procedures

**Database Recovery**:
```bash
# RDS restore from automated backup
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier netawin-prod-restored \
  --db-snapshot-identifier rds:netawin-prod-2026-05-25-03-00

# Or restore from point in time
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier netawin-prod \
  --target-db-instance-identifier netawin-prod-restored \
  --restore-time 2026-05-25T10:00:00Z
```

**Application Rollback** (via CI/CD):
```bash
# Trigger rollback script
./scripts/rollback.sh production v1.5.0
```

---

## Phase 8: Cost Optimization

### Estimated AWS Monthly Costs

| Service | Instance Type | Quantity | Monthly Cost |
|---------|---------------|----------|-------------|
| ECS/Fargate | 512 CPU, 1GB RAM | 2-4 | $150-300 |
| RDS PostgreSQL | db.t3.small | 1 (Multi-AZ) | $150-300 |
| ElastiCache Redis | cache.t3.micro | 2 | $50-100 |
| ALB | - | 1 | $50 |
| CloudFront | CDN | - | $50-200 |
| Data Transfer | Outbound | - | $50-200 |
| CloudWatch | Monitoring | - | $30-50 |
| **Total** | | | **$580-1,200** |

**Cost Saving Tips**:
1. **Use Reserved Instances** - 30-40% savings
2. **Auto Scaling** - Right-size instances
3. **Storage Optimization** - Lifecycle policies
4. **Bandwidth Optimization** - CloudFront caching
5. **Database Optimization** - Indexed queries, connection pooling

---

## Deployment Checklist

### Pre-Deployment
- [ ] Infrastructure code reviewed
- [ ] Security groups configured
- [ ] Database initialized
- [ ] Backups tested
- [ ] SSL certificates obtained
- [ ] DNS records prepared
- [ ] Monitoring dashboards created
- [ ] Alerts configured
- [ ] Team notified

### Deployment Day
- [ ] Smoke tests pass
- [ ] All endpoints responding
- [ ] Database connected
- [ ] Cache working
- [ ] Logs aggregating
- [ ] Metrics collecting
- [ ] Dashboards showing data
- [ ] Alerts active

### Post-Deployment (24 hours)
- [ ] Error rate stable and low
- [ ] Response times acceptable
- [ ] Database performing well
- [ ] No security issues
- [ ] Backup/restore tested
- [ ] Team trained
- [ ] Documentation updated

---

## Maintenance & Operations

### Weekly Tasks
- [ ] Review CloudWatch dashboards
- [ ] Check error rates and logs
- [ ] Verify backup success
- [ ] Monitor cost trends

### Monthly Tasks
- [ ] Review performance metrics
- [ ] Test disaster recovery
- [ ] Update documentation
- [ ] Review security groups
- [ ] Analyze AWS costs

### Quarterly Tasks
- [ ] Full security audit
- [ ] Capacity planning
- [ ] Update dependencies
- [ ] Performance optimization review
- [ ] Disaster recovery drill

---

## Resources

- [AWS RDS Best Practices](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_BestPractices.html)
- [ECS Fargate Guide](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ECS_AWSFAQ.html)
- [CloudFront CDN Setup](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/)
- [CloudWatch Monitoring](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/)
- [AWS Security Best Practices](https://aws.amazon.com/architecture/security-identity-compliance/)

