# Hardal OG Generator

This project generates Open Graph images for Hardal blog posts at scale.

It was built for a case where there are 1,000+ posts and each one needs a branded OG image with consistent design, dynamic metadata, and automation-friendly workflows.

## What this app does

- Generates OG images in the correct size (`1200x630`)
- Uses Hardal branding (logo, color system, category-driven styles)
- Supports dynamic content: `title`, `author`, `category`, `date`
- Shows a live preview before download
- Exports one image at a time or as a ZIP for batches
- Accepts CSV upload for bulk generation
- Exposes API endpoints for integration with CMS/workflows

## Tech stack

- Next.js (App Router + TypeScript)
- Vercel OG Image Generation (`next/og` + `ImageResponse`)
- PapaParse (CSV parsing)
- JSZip (batch ZIP export)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quick test flow

1. Edit title/author/category/date in the UI.
2. Confirm the preview updates.
3. Click `Download PNG`.
4. Upload `sample-og-upload.csv` and click `Download Batch ZIP`.

Sample file included in this repo:
- `sample-og-upload.csv`

## CSV format

The upload expects these columns:

```csv
title,author,category,date
How Hardal Ships Faster,Stelios Kotzampasis,Hardal Setup,2026-03-31
```

## API reference

### `GET /api/og`

Generates a single OG image.

Query parameters:

- `title`
- `author`
- `category`
- `date`
- `download=1` (optional, forces attachment download)

Example:

```bash
curl "http://localhost:3000/api/og?title=Hello&author=Stelios%20Kotzampasis&category=Hardal%20Setup&date=2026-03-31" --output og.png
```

### `POST /api/batch`

Generates a ZIP file with multiple OG images.

Request body:

```json
{
  "posts": [
    {
      "title": "How Hardal Ships Faster",
      "author": "Stelios Kotzampasis",
      "category": "Hardal Setup",
      "date": "2026-03-31"
    }
  ]
}
```

Example:

```bash
curl -X POST "http://localhost:3000/api/batch" \
  -H "Content-Type: application/json" \
  -d '{"posts":[{"title":"Hello","author":"Stelios Kotzampasis","category":"Hardal Setup","date":"2026-03-31"}]}' \
  --output hardal-og-images.zip
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Select the default `Next.js` settings.
4. Deploy.

No extra environment variables are required.

## Notes

- Title is truncated to 60 characters in the OG output.
- Category styles are automatically varied while staying inside Hardal brand colors.
- Backgrounds rotate across branded variants per category for visual variety.
