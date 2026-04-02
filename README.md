# Preoss Parking UAT

End-to-end parking management service deployed on **AWS ECS Fargate** with a fully automated **CodePipeline → CodeBuild → CodeDeploy (Blue/Green)** CI/CD pipeline.

---

## Project Structure

```
preoss-parking-uat/
│
├── src/                        # Node.js application source
│   ├── app.js                  # Express entry point
│   └── package.json
│
├── Dockerfile                  # Multi-stage Docker build
├── buildspec.yml               # CodeBuild – build, test, push to ECR
├── appspec.yml                 # CodeDeploy – blue/green ECS config
├── taskdef.json                # ECS Fargate task definition
├── imagedefinitions.json       # CodePipeline deploy stage reference
│
├── infrastructure/
│   ├── ecs-cluster.yml         # CloudFormation – ECS cluster & service
│   ├── alb.yml                 # CloudFormation – ALB + target groups
│   └── pipeline.yml            # CloudFormation – full CI/CD pipeline
│
└── README.md
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| AWS CLI | ≥ 2.x |
| Docker | ≥ 24.x |
| Node.js | ≥ 18.x |

---

## Local Development

```bash
cd src
npm install
npm start
# App runs at http://localhost:3000
```

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | ALB health check |
| GET | `/api/parking/slots` | Available/occupied slot count |
| POST | `/api/parking/reserve` | Reserve a slot |
| DELETE | `/api/parking/reserve/:id` | Release a reservation |

---

## Deployment

### 1 – Bootstrap Infrastructure (one-time)

```bash
# Deploy ALB first (ECS cluster imports ALB exports)
aws cloudformation deploy \
  --template-file infrastructure/alb.yml \
  --stack-name preoss-parking-uat-alb \
  --parameter-overrides \
      VpcId=<VPC_ID> \
      PublicSubnet1=<SUBNET_1> \
      PublicSubnet2=<SUBNET_2> \
      CertificateArn=<ACM_CERT_ARN> \
  --capabilities CAPABILITY_NAMED_IAM

# Deploy ECS cluster & service
aws cloudformation deploy \
  --template-file infrastructure/ecs-cluster.yml \
  --stack-name preoss-parking-uat-ecs \
  --parameter-overrides \
      VpcId=<VPC_ID> \
      PrivateSubnet1=<SUBNET_1> \
      PrivateSubnet2=<SUBNET_2> \
  --capabilities CAPABILITY_NAMED_IAM

# Deploy CI/CD pipeline
aws cloudformation deploy \
  --template-file infrastructure/pipeline.yml \
  --stack-name preoss-parking-uat-pipeline \
  --parameter-overrides \
      GitHubOwner=<YOUR_ORG> \
      GitHubConnectionArn=<CODESTAR_ARN> \
  --capabilities CAPABILITY_NAMED_IAM
```

### 2 – Push Code to Trigger Pipeline

```bash
git checkout uat
git push origin uat
# Pipeline auto-triggers: Source → Build → Blue/Green Deploy
```

---

## CI/CD Flow

```
GitHub (uat branch)
        │
        ▼
  CodePipeline
        │
        ├──► CodeBuild  ──► Run tests ──► docker build ──► ECR push
        │
        └──► CodeDeploy ──► Blue/Green ECS swap ──► ALB traffic shift
```

---

## Configuration Reference

| File | Purpose |
|------|---------|
| `buildspec.yml` | Defines build, test, and push steps for CodeBuild |
| `appspec.yml` | Tells CodeDeploy how to swap Blue/Green ECS task sets |
| `taskdef.json` | Fargate task CPU/memory, container env vars, secrets, health check |
| `imagedefinitions.json` | Maps container name → ECR image URI for CodePipeline |

---

## SSM Parameter Store Keys

| Key | Description |
|-----|-------------|
| `/preoss/parking/uat/aws-account-id` | AWS Account ID used in buildspec |
| `/preoss/parking/uat/db-password` | Database password injected at runtime |

---

## License

Internal – Preoss Technologies © 2025
