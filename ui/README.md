# Translation Service UI

A Vue 3 + TypeScript + Tailwind CSS web interface for managing locale translations.

## Features

- 📥 **Download Templates** - Download locale templates as .xlsx files
- 📤 **Import Translations** - Upload translated .xlsx or .csv files
- 📋 **Manage Mappings** - View all published locale files and metadata
- 🔄 **Job Status** - Track async import job progress in real-time
- 🎯 **Clean UI** - Intuitive navigation with Tailwind CSS styling

## Setup

### Prerequisites
- Node 20+
- pnpm 9+
- Backend Translation Service running on `localhost:3001`

### Installation

```bash
cd ~/Desktop/translation-service/ui

# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

The UI will be available at `http://localhost:5173`

## Project Structure

```
src/
├── pages/                  # Page components
│   ├── DownloadTemplate.vue
│   ├── ImportTranslations.vue
│   ├── ManageMappings.vue
│   └── JobStatus.vue
├── components/             # Reusable components
│   ├── Sidebar.vue
│   ├── Button.vue
│   ├── Select.vue
│   ├── FileInput.vue
│   └── LoadingSpinner.vue
├── services/               # API service
│   └── translationService.ts
├── composables/            # Shared logic
│   └── useTranslations.ts
├── types/                  # TypeScript types
│   └── index.ts
├── router.ts              # Vue Router setup
├── App.vue                # Root layout
├── main.ts                # Entry point
└── style.css              # Tailwind CSS
```

## Pages

### Download Template
Select a module and language, then download the .xlsx template. Edit it in Excel or Google Sheets and upload via Import Translations.

### Import Translations
Upload a .xlsx or .csv file with translations. The backend will validate, commit to GitHub, upload to S3, and invalidate the CDN cache.

### Manage Mappings
View all published locale files organized by module and language. Download any mapping or filter by module/language.

### Job Status
Track the progress of async import jobs. Shows step-by-step status (parse → validate → commit → upload → CDN).

## API Integration

The UI connects to the backend Translation Service API at `/api/v1/translations/`:

- `GET /mappings` - List available modules and languages
- `GET /template?module=X&lang=Y` - Download locale template
- `POST /import` - Upload translation file
- `GET /status/:jobId` - Check async job progress
- `GET /:module/:lang` - Redirect to CDN URL

Vite proxy (vite.config.ts) automatically routes `/api/*` to `http://localhost:3001`.

## Styling

Built with **Tailwind CSS** for utility-first design:
- Color scheme: Blue/Gray
- Responsive layout with flexbox/grid
- Dark mode support ready (extend tailwind.config.js)

## Development

```bash
# Watch mode (HMR enabled)
pnpm dev

# Type checking
npx vue-tsc --noEmit

# Build and preview
pnpm build && pnpm preview
```

## Troubleshooting

### Backend not connecting
- Ensure backend is running: `pnpm dev` in `~/Desktop/translation-service/`
- Check if listening on `localhost:3001`
- Verify `.env` credentials in backend are correct

### File upload fails
- Check file format: `.xlsx` or `.csv` only
- Ensure file has "key" and "value" columns
- Check console (DevTools) for error details

### Slow page loads
- Open DevTools → Network tab
- Check if API requests are slow or failing
- Verify backend logs for errors

## Next Steps

1. Start the backend: `cd ~/Desktop/translation-service && pnpm dev`
2. Start the UI: `cd ~/Desktop/translation-service/ui && pnpm dev`
3. Open `http://localhost:5173` in your browser
4. Test the flow: Download → Edit → Upload → Check Status
