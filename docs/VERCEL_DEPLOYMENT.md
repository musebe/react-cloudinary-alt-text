# Deploy Altelier to Vercel

This guide deploys the Vite frontend and Cloudinary Express API to one Vercel project. Local development keeps ports `5173` and `8787`; Vercel uses one public domain and a serverless function.

## Understand the production structure

The repository separates the Express application from its runtime entry points:

- `server/app.ts` defines the Express routes and Cloudinary configuration
- `server/index.ts` starts port `8787` during local development
- `api/[...path].ts` exports the Express application as a Vercel Function
- `vercel.json` selects Vite, builds `dist`, and configures the function

Vercel does not run `npm run dev` in production.

## Add the project to Vercel

Use Git integration for automatic preview deployments:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Open the [Vercel dashboard](https://vercel.com/new).
3. Import the repository.
4. Keep the root directory set to the repository root.
5. Confirm that the framework preset is **Vite**.
6. Confirm that the build command is `npm run build`.
7. Confirm that the output directory is `dist`.

The committed `vercel.json` supplies the same build settings.

## Configure environment variables

Open **Project → Settings → Environment Variables** and add these values:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_CLOUDINARY_CLOUD_NAME` | Build and browser | Configure Cloudinary delivery and uploads |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Build and browser | Select the unsigned upload preset |
| `CLOUDINARY_CLOUD_NAME` | Function | Configure the Cloudinary Admin API |
| `CLOUDINARY_API_KEY` | Function | Authenticate Cloudinary server requests |
| `CLOUDINARY_API_SECRET` | Function | Sign Cloudinary server requests |
| `CLOUDINARY_ASSET_FOLDER` | Function | Restrict reads and deletes to `altelier-blog` |
| `ALTELIER_DELETE_TOKEN` | Function | Protect destructive gallery actions |

Apply the values to **Preview** and **Production**. Add development values only if you plan to use `vercel dev`.

Do not create a `PORT` variable. Do not prefix server secrets with `VITE_`.

Generate a delete token locally:

```bash
openssl rand -hex 32
```

Store that value in a password manager. The interface requests it before deletion and does not save it in browser storage.

## Create a preview deployment

Push a non-production branch or run:

```bash
vercel
```

Use the preview URL to test the complete workflow before promoting the deployment.

## Verify the preview

Run these checks on the preview URL:

1. Open `/api/health` and confirm that `cloudinaryConfigured` is `true`.
2. Confirm that `deletionConfigured` is `true`.
3. Load the accessibility library and confirm that assets appear.
4. Upload an image and wait for its saved alt description.
5. Refresh the page and confirm that the description persists.
6. Open the React, HTML, Vue, and CMS examples.
7. Delete a disposable test asset with `ALTELIER_DELETE_TOKEN`.
8. Confirm that the gallery count refreshes.

## Promote to production

Promote the verified preview in the Vercel dashboard, merge the production branch, or run:

```bash
vercel --prod
```

Recheck `/api/health`, upload, metadata retrieval, and deletion after promotion.

## Protect the public upload preset

The browser uses an unsigned Cloudinary preset, so its name is public by design. Keep the preset restricted:

- Accept images only
- Allow `jpg`, `jpeg`, `png`, `webp`, and `avif`
- Keep the 10 MB client upload limit
- Store assets in `altelier-blog`
- Keep generated public IDs and unique filenames enabled

Use signed uploads before adapting this demo for untrusted production traffic or user accounts.
