# Translation Service

A production-ready microservice for managing localization assets across Uniphore products. Supports GitHub version control, S3/CloudFront distribution, file upload/validation, and in-memory mapping.

## Quick Start

### 1. Setup

```bash
# Install dependencies
pnpm install

# Create .env from template
cp .env.example .env

# Edit .env with your GitHub, AWS, and CloudFront credentials
# GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN
# AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET
# CLOUDFRONT_DISTRIBUTION_ID, CDN_BASE_URL
```

### 2. Run

```bash
# Development (watch mode)
pnpm dev

# Production build
pnpm build
pnpm start
```

Server starts on http://0.0.0.0:3001

### 3. Test

```bash
# Health check
curl http://localhost:3001/health

# Download template
curl 'http://localhost:3001/api/v1/translations/template?module=measurement&lang=en' \
  -o template.xlsx

# Upload translations
curl -X POST http://localhost:3001/api/v1/translations/import \
  -F "file=@template.xlsx" \
  -F "module=measurement" \
  -F "lang=fr"

# List mappings
curl http://localhost:3001/api/v1/translations/mappings
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/v1/translations/template` | Download locale as .xlsx |
| POST | `/api/v1/translations/import` | Upload .xlsx/.csv |
| GET | `/api/v1/translations/status/:jobId` | Async job status |
| GET | `/api/v1/translations/mappings` | List modules/langs |
| GET | `/api/v1/translations/:module/:lang` | Redirect to CDN |

## File Structure

```
src/
├── server.ts           # Entry point
├── app.ts              # Fastify setup
├── config.ts           # Environment config
├── types/index.ts      # TypeScript types
├── services/           # Core business logic
│   ├── parser.service.ts
│   ├── validator.service.ts
│   ├── converter.service.ts
│   ├── github.service.ts
│   ├── s3.service.ts
│   ├── mapping.service.ts
│   └── job.service.ts
├── routes/             # API endpoints
│   ├── template.ts
│   ├── import.ts
│   ├── locales.ts
│   ├── mappings.ts
│   └── status.ts
└── utils/json.utils.ts # Helpers
```

## GitHub Repository Structure

```
localization-repo/
├── measurement/
│   └── locales/
│       ├── en.json    (base)
│       ├── fr.json
│       └── es.json
├── kaas/
│   └── locales/
│       └── en.json
├── common/
│   └── locales/
│       └── en-US.json
└── ... (all modules)
```

## S3 + CDN Structure

```
s3://my-locales-bucket/
└── locales/
    ├── measurement/en.json
    ├── measurement/fr.json
    └── kaas/en.json
```

CDN serves at: `https://cdn-domain.cloudfront.net/locales/{module}/{lang}.json`

## Validation Pipeline

1. **File validation** — MIME type, size limit
2. **Row validation** — required fields, key format, duplicates (blocks)
3. **Conversion** — dot-notation → nested JSON
4. **Schema diff** — unknown/missing keys (warnings only)

## Workflow

1. **Download template:**
   ```
   GET /template?module=measurement&lang=en
   → Returns .xlsx with all keys pre-filled
   ```

2. **Edit & upload:**
   ```
   POST /import
   → Validates, converts, commits to GitHub, uploads to S3, invalidates CDN
   ```

3. **Async for large files (≥500 keys):**
   ```
   POST /import → 202 with jobId
   GET /status/{jobId} → Poll for progress
   ```

## Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# GitHub
GITHUB_OWNER=your-org
GITHUB_REPO=localization-repo
GITHUB_TOKEN=ghp_xxxxx
GITHUB_BRANCH=main

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxxxx
AWS_SECRET_ACCESS_KEY=xxxxx
S3_BUCKET=my-locales-bucket
S3_FOLDER=locales

# CloudFront
CLOUDFRONT_DISTRIBUTION_ID=XXXXX
CDN_BASE_URL=https://d1234567.cloudfront.net

# Limits
MAX_FILE_SIZE_MB=10
MAX_ROWS=50000
```

## Dependencies

- **fastify** — HTTP server
- **@octokit/rest** — GitHub API client
- **@aws-sdk/client-s3** — S3 uploads
- **@aws-sdk/client-cloudfront** — CDN invalidation
- **xlsx** — Excel file parsing
- **zod** — Schema validation

## Troubleshooting

**GitHub 404 on commit:**
- Verify GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN
- Ensure repo exists and token has write access

**S3 403 Forbidden:**
- Check AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
- Verify IAM permissions for S3 and CloudFront

**CDN 404 on file:**
- Check CloudFront distribution is configured
- Verify S3 bucket is the origin

**File parse error:**
- Ensure .xlsx has "key" and "value" columns in header row
- Check file encoding is UTF-8

## License

MIT
