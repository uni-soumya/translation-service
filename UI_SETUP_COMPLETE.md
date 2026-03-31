# ✅ Translation Service UI — Setup Complete

Vue 3 web interface for the Translation Service is ready to use!

## 📂 Files Created

**Location:** `~/Desktop/translation-service/ui/`

```
ui/
├── src/
│   ├── pages/
│   │   ├── DownloadTemplate.vue       ← Download locale as .xlsx
│   │   ├── ImportTranslations.vue     ← Upload .xlsx/.csv files
│   │   ├── ManageMappings.vue         ← View published locales
│   │   └── JobStatus.vue              ← Track async job progress
│   ├── components/
│   │   ├── Sidebar.vue                ← Main navigation
│   │   ├── Button.vue
│   │   ├── Select.vue
│   │   ├── FileInput.vue             ← Drag-and-drop file upload
│   │   └── LoadingSpinner.vue
│   ├── services/
│   │   └── translationService.ts      ← API client
│   ├── composables/
│   │   └── useTranslations.ts         ← Shared state/logic
│   ├── types/
│   │   └── index.ts
│   ├── App.vue                        ← Root layout
│   ├── router.ts                      ← Vue Router
│   ├── main.ts                        ← Entry point
│   └── style.css                      ← Tailwind CSS
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── README.md
└── .gitignore
```

## 🚀 Quick Start

### Terminal 1: Start Backend

```bash
cd ~/Desktop/translation-service
pnpm dev
```

Expected output:
```
╔════════════════════════════════════════════╗
║ 🎯 Translation Service                     ║
║ Running on http://0.0.0.0:3001            ║
╚════════════════════════════════════════════╝
```

### Terminal 2: Start UI

```bash
cd ~/Desktop/translation-service/ui
pnpm dev
```

Expected output:
```
VITE v5.4.21  ready in 123 ms

➜  Local:   http://localhost:5173/
```

### Browser

Open **http://localhost:5173** and you should see:
- Sidebar with navigation (Download, Import, Mappings, Job Status)
- Header: "Translation Service v1.0.0"
- Initial page: Download Template (empty until you set up backend)

## 📖 Pages Overview

### 1. Download Template
- **Purpose:** Get locale template as .xlsx file
- **Steps:**
  1. Select a module (measurement, kaas, common, etc.)
  2. Select a language (en, fr, es, etc.)
  3. Click "Download Template"
  4. File saves as `{module}_{lang}_template.xlsx`
- **Use case:** Translator downloads template, edits in Excel/Sheets, uploads back

### 2. Import Translations
- **Purpose:** Upload edited translation files
- **Features:**
  - Drag-and-drop file upload
  - .xlsx and .csv support
  - Real-time validation feedback
  - Progress tracking for async jobs
- **Steps:**
  1. Select module and language
  2. Drag file or click to browse
  3. Click "Upload File"
  4. See progress in Job Status section
  5. If async (500+ keys), get job ID for tracking

### 3. Manage Mappings
- **Purpose:** View all published locales
- **Features:**
  - Filter by module
  - Filter by language
  - View commit SHA, upload time, S3 path
  - Download any locale anytime
  - Statistics dashboard (total mappings, modules, languages)
- **Use case:** Audit what's published, download existing locales

### 4. Job Status (Dynamic Route)
- **Purpose:** Track async upload progress
- **Shows:**
  - Job ID
  - Current status (pending → processing → done)
  - Step-by-step progress (parse → validate → commit → upload → CDN)
  - Warnings and errors
  - Key count
- **Auto-polls** every 2 seconds until done or failed

## 🔌 API Connection

The UI connects to backend at `/api/v1/translations/` (proxied by Vite):

```
GET  /mappings?module=X              → List locales
GET  /template?module=X&lang=Y       → Download .xlsx
POST /import                         → Upload file
GET  /status/{jobId}                 → Check job progress
GET  /{module}/{lang}                → Redirect to CDN
```

Vite proxy in `vite.config.ts` automatically routes to `http://localhost:3001`

## 🎨 UI Features

- **Responsive Design:** Works on desktop and tablet
- **Tailwind CSS:** Utility-first styling, easy to customize
- **Dark Indicators:** Status badges (green/red/blue)
- **Loading States:** Spinners during API calls
- **Error Handling:** Clear error messages throughout
- **Drag-and-Drop:** File upload with visual feedback
- **Real-time Updates:** Job status polls automatically

## 📝 Typical Workflow

```
1. Backend creates empty GitHub repo with locale structure
2. User opens UI at localhost:5173
3. UI fetches /mappings, shows available modules
4. User selects module (e.g., measurement)
5. User downloads template → measurement_en_template.xlsx
6. User opens Excel, adds/edits translations
7. User uploads file via Import page
8. Backend: parse → validate → commit to GitHub → upload to S3 → invalidate CDN
9. User checks Job Status page for progress
10. Once done, file is published to CDN
11. Frontend app fetches from CDN via route guards
```

## 🛠️ Development

### Add New Page
1. Create `src/pages/NewPage.vue`
2. Add route to `src/router.ts`
3. Add nav item to `src/components/Sidebar.vue`

### Add New Component
1. Create `src/components/NewComponent.vue`
2. Use Tailwind CSS classes for styling
3. Export TypeScript props/emits

### Customize Colors/Styling
1. Edit `tailwind.config.js` for theme colors
2. Edit `src/style.css` for global styles
3. Update component classes in `.vue` files

## 🆘 Troubleshooting

### UI shows "Failed to fetch mappings"
- **Check:** Is backend running? `pnpm dev` in translation-service/
- **Check:** Is it on port 3001?
- **Check:** Do you have valid GitHub credentials in .env?

### File upload says "validation_failed"
- **Check:** File has "key" and "value" columns
- **Check:** No duplicate keys
- **Check:** File is .xlsx or .csv
- **Check:** File size < 10 MB

### Job Status page is blank
- **Check:** Job ID in URL is correct
- **Check:** Backend is responding to `/status/{jobId}` calls
- **Check:** Browser DevTools → Network tab for 404 errors

### Slow performance
- **Check:** Network tab in DevTools for slow API calls
- **Check:** Backend logs for database/GitHub delays
- **Check:** Browser console for errors

## 📦 Production Build

```bash
cd ~/Desktop/translation-service/ui

# Build for production
pnpm build

# Creates dist/ folder ready to deploy
# Can be served via nginx, Vercel, S3, etc.
```

## ✨ Key Technologies

- **Vue 3** - Composition API, setup syntax
- **TypeScript** - Full type safety
- **Vite** - Fast build tool with HMR
- **Tailwind CSS** - Utility-first CSS
- **Vue Router** - Client-side routing
- **Axios** - HTTP client for APIs

## 📚 Next Steps

1. **Start both services:**
   ```bash
   # Terminal 1
   cd ~/Desktop/translation-service && pnpm dev

   # Terminal 2
   cd ~/Desktop/translation-service/ui && pnpm dev
   ```

2. **Open UI:**
   - Browser → http://localhost:5173

3. **Set up GitHub:**
   - Create localization-repo with locale files
   - Add GITHUB_TOKEN to backend .env

4. **Test the flow:**
   - Download template
   - Edit and upload
   - Check Job Status
   - Verify on GitHub

5. **Integrate with ng-products:**
   - Copy frontend integration files
   - Add route guards
   - Set VITE_LOCALES_CDN_URL

## ✅ Checklist

- [x] Backend Translation Service created
- [x] Vue 3 UI created
- [x] All 4 pages implemented
- [x] API client (translationService.ts) created
- [x] Components (Button, Select, FileInput, etc.) created
- [x] Tailwind CSS configured
- [x] Vue Router set up
- [x] Dependencies installed
- [x] pnpm dev works for both services
- [ ] GitHub repo with locale files set up (manual step)
- [ ] S3 bucket and CloudFront created (manual step)
- [ ] Frontend integration with route guards (manual step)

## 🎯 You're All Set!

The complete Translation Service with UI is ready to use. Start the backend, start the UI, and open http://localhost:5173 to begin managing translations! 🚀
