# CI/CD Workflow Guide

## Overview

This project uses GitHub Actions for continuous integration and deployment. Four workflows are configured to ensure code quality, security, and smooth deployments.

## Workflows

### 1. CI Pipeline (`ci.yml`)

**Triggers**: Push and PR to `main` or `develop` branches

**Jobs**:
- **lint**: ESLint code quality checks
- **type-check**: TypeScript compilation validation
- **build**: Next.js production build + artifact upload
- **docker-build**: Docker image build and smoke test
- **security-audit**: npm audit for vulnerabilities
- **summary**: Aggregates all job results

**Artifacts**: Build output stored for 7 days

### 2. PR Validation (`pr-validation.yml`)

**Triggers**: Pull request events (open, synchronize, reopen)

**Jobs**:
- **validate**: Full validation suite (lint, type-check, build)
  - Checks for console.log in production code
  - Analyzes bundle size
  - Posts results as PR comment
- **size-check**: Detailed bundle size analysis

**Features**: Automatic PR comments with build results

### 3. Deploy (`deploy.yml`)

**Triggers**: 
- Push to `main` branch
- Version tags (e.g., `v1.0.0`)

**Jobs**:
- **deploy**: Production deployment
  - Build application
  - Build and push Docker image (configurable)
  - Create GitHub release (for tags)
  - Deploy to server (ready to configure)

**Configuration Required**:
- Docker Hub credentials (if pushing images)
- Server deployment configuration (if deploying)

### 4. Dependency Check (`dependency-check.yml`)

**Triggers**: 
- Weekly schedule (Mondays at 9 AM UTC)
- Manual workflow dispatch

**Jobs**:
- **check-dependencies**: Audit dependencies
  - List outdated packages
  - Run security audit
  - Generate dependency report
  - Upload report artifact

**Artifacts**: Dependency report stored for 30 days

## Setup Instructions

### Initial Setup

1. **Initialize Git repository**:
```bash
git init
git add .
git commit -m "Initial commit with CI/CD workflows"
```

2. **Push to GitHub**:
```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/products-assessment.git
git push -u origin main
```

3. **Workflows activate automatically** on the first push!

### Configure Secrets (Optional for Deployment)

Go to **Repository Settings** → **Secrets and variables** → **Actions**

Add the following secrets:

#### For Docker Hub:
- `DOCKER_USERNAME`: Your Docker Hub username
- `DOCKER_PASSWORD`: Docker Hub access token

#### For Server Deployment:
- `DEPLOY_SERVER`: Server hostname/IP
- `DEPLOY_USER`: SSH username
- `SSH_PRIVATE_KEY`: SSH private key for deployment

### Enable Workflow Features

#### To enable Docker image push:
Edit `.github/workflows/deploy.yml`:
```yaml
- name: Build and push Docker image
  uses: docker/build-push-action@v5
  with:
    push: true  # Change from false to true
```

#### To enable server deployment:
Uncomment and configure the deployment step in `deploy.yml`:
```yaml
- name: Deploy to server
  run: |
    ssh ${{ secrets.DEPLOY_USER }}@${{ secrets.DEPLOY_SERVER }} \
      "docker pull products-dashboard:latest && docker-compose up -d"
```

## Manual Workflow Triggers

### Trigger dependency check manually:
```bash
# Using GitHub CLI
gh workflow run dependency-check.yml

# Or via GitHub UI: Actions → Dependency Check → Run workflow
```

### Create a release:
```bash
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```

This automatically triggers the deploy workflow and creates a GitHub release.

## Monitoring Workflows

### View workflow runs:
- Navigate to **Actions** tab in GitHub
- Click on any workflow to see details
- View logs for each job

### Check status badges:
Status badges in README.md show current workflow status:
- Green: Passing
- Red: Failing
- Orange: Running

### PR Checks:
Pull requests show status checks directly:
- ✅ All checks passed
- ❌ Some checks failed (view details)

## Workflow Best Practices

### Branch Strategy:
- **main**: Production-ready code (deploy workflow runs)
- **develop**: Development branch (CI workflow runs)
- **feature/***: Feature branches (PR validation on PR creation)

### Pull Request Process:
1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and commit
3. Push branch: `git push origin feature/my-feature`
4. Create PR to `develop` or `main`
5. PR validation runs automatically
6. Review PR comments with build results
7. Merge after approval and passing checks

### Version Tagging:
Follow semantic versioning (MAJOR.MINOR.PATCH):
```bash
# Patch release (bug fixes)
git tag v1.0.1

# Minor release (new features)
git tag v1.1.0

# Major release (breaking changes)
git tag v2.0.0
```

## Troubleshooting

### Build fails in CI but works locally:
- Check Node.js version (must be 18+)
- Ensure all dependencies are in package.json
- Run `npm ci` locally to simulate CI environment

### Docker build fails:
- Verify Dockerfile syntax
- Check .dockerignore is properly configured
- Test build locally: `npm run docker:build`

### Workflow not triggering:
- Verify branch names match workflow triggers
- Check GitHub Actions are enabled in repository settings
- Ensure .github/workflows files are valid YAML

### Secrets not working:
- Verify secret names match exactly (case-sensitive)
- Re-add secrets if recently changed
- Check if secrets are accessible in workflow scope

## Performance Tips

### Caching:
- Node modules are cached automatically via `actions/setup-node`
- Docker layers are cached via GitHub Actions cache
- Build artifacts are cached between jobs

### Parallel Execution:
- Jobs run in parallel when possible
- Use `needs:` to control job dependencies
- Keep jobs focused and fast

### Cost Optimization:
- Use job conditions to skip unnecessary runs
- Set appropriate artifact retention periods
- Use self-hosted runners for private repos (if needed)

## Next Steps

### Recommended Enhancements:
1. Add unit/integration tests and run in CI
2. Set up code coverage reporting
3. Add Lighthouse CI for performance checks
4. Configure automated dependency updates (Dependabot)
5. Set up branch protection rules
6. Add code quality gates (SonarCloud, CodeClimate)

### Production Deployment:
1. Configure server credentials
2. Set up staging environment
3. Enable Docker image push
4. Configure deployment notifications (Slack, email)
5. Set up rollback procedures

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Semantic Versioning](https://semver.org/)

