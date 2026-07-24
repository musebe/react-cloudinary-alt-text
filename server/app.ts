import 'dotenv/config'

import { timingSafeEqual } from 'node:crypto'
import { v2 as cloudinary } from 'cloudinary'
import express from 'express'

const app = express()
const cloudName =
  process.env.CLOUDINARY_CLOUD_NAME ??
  process.env.VITE_CLOUDINARY_CLOUD_NAME ??
  ''
const apiKey = process.env.CLOUDINARY_API_KEY ?? ''
const apiSecret = process.env.CLOUDINARY_API_SECRET ?? ''
const assetFolder = process.env.CLOUDINARY_ASSET_FOLDER ?? 'altelier-blog'
const assetDeleteToken = process.env.ALTELIER_DELETE_TOKEN ?? ''
const deletionRequiresToken = Boolean(
  assetDeleteToken ||
    process.env.VERCEL ||
    process.env.NODE_ENV === 'production',
)

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
})

type SearchResource = {
  asset_id: string
  public_id: string
  display_name?: string
  format: string
  width: number
  height: number
  bytes: number
  created_at: string
  secure_url: string
  asset_folder?: string
  tags?: string[]
  context?: {
    alt?: string
    custom?: {
      alt?: string
    }
  }
}

type DeleteResourcesResult = {
  deleted?: Record<string, string>
}

function getStoredAlt(resource: Pick<SearchResource, 'context'>) {
  return (
    resource.context?.custom?.alt?.trim() ||
    resource.context?.alt?.trim() ||
    null
  )
}

function hasServerCredentials() {
  return Boolean(cloudName && apiKey && apiSecret)
}

function deleteTokenMatches(candidate: string) {
  if (!assetDeleteToken || !candidate) return false

  const expected = Buffer.from(assetDeleteToken)
  const received = Buffer.from(candidate)

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  )
}

function escapeSearchValue(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')
}

function resourceBelongsToAssetFolder(resource: SearchResource) {
  return (
    resource.asset_folder === assetFolder ||
    resource.public_id.startsWith(`${assetFolder}/`)
  )
}

app.disable('x-powered-by')
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({
    ok: true,
    cloudinaryConfigured: hasServerCredentials(),
    deletionConfigured: Boolean(assetDeleteToken),
    deletionRequiresToken,
    folder: assetFolder,
  })
})

app.get('/api/assets/metadata', async (request, response) => {
  if (!hasServerCredentials()) {
    response.status(503).json({
      error: 'Cloudinary server credentials are not configured.',
      code: 'CLOUDINARY_NOT_CONFIGURED',
    })
    return
  }

  const publicId =
    typeof request.query.publicId === 'string'
      ? request.query.publicId.trim()
      : ''

  if (!publicId || !publicId.startsWith(`${assetFolder}/`)) {
    response.status(400).json({
      error: `publicId must identify an image in ${assetFolder}.`,
      code: 'INVALID_PUBLIC_ID',
    })
    return
  }

  try {
    const resource = (await cloudinary.api.resource(publicId, {
      resource_type: 'image',
      type: 'upload',
      context: true,
      tags: true,
    })) as SearchResource

    response.setHeader('Cache-Control', 'no-store')
    response.json({
      publicId: resource.public_id,
      alt: getStoredAlt(resource),
      tags: resource.tags ?? [],
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Cloudinary metadata lookup failed.'

    response.status(502).json({
      error: message,
      code: 'CLOUDINARY_METADATA_LOOKUP_FAILED',
    })
  }
})

app.delete('/api/assets', async (request, response) => {
  if (!hasServerCredentials()) {
    response.status(503).json({
      error: 'Cloudinary server credentials are not configured.',
      code: 'CLOUDINARY_NOT_CONFIGURED',
    })
    return
  }

  const providedDeleteToken = request.header('x-altelier-delete-token') ?? ''

  if (deletionRequiresToken && !assetDeleteToken) {
    response.status(503).json({
      error: 'Asset deletion is not configured on this deployment.',
      code: 'ASSET_DELETION_NOT_CONFIGURED',
    })
    return
  }

  if (assetDeleteToken && !deleteTokenMatches(providedDeleteToken)) {
    response.status(401).json({
      error: 'The admin delete token is incorrect.',
      code: 'INVALID_DELETE_TOKEN',
    })
    return
  }

  const requestBody = request.body as { assetIds?: unknown }
  const requestedAssetIds: unknown[] = Array.isArray(requestBody.assetIds)
    ? requestBody.assetIds
    : []
  const assetIds: string[] = [
    ...new Set<string>(
      requestedAssetIds.filter(
        (value: unknown): value is string =>
          typeof value === 'string' && value.trim().length > 0,
      ),
    ),
  ]

  if (!assetIds.length || assetIds.length > 100) {
    response.status(400).json({
      error: 'Choose between 1 and 100 images to delete.',
      code: 'INVALID_ASSET_IDS',
    })
    return
  }

  try {
    const lookup = await cloudinary.api.resources_by_asset_ids(assetIds, {
      resource_type: 'image',
      type: 'upload',
    })
    const resources = (lookup.resources ?? []) as unknown as SearchResource[]
    const assetsBelongToFolder =
      resources.length === assetIds.length &&
      resources.every(
        (resource) =>
          resourceBelongsToAssetFolder(resource) &&
          assetIds.includes(resource.asset_id),
      )

    if (!assetsBelongToFolder) {
      response.status(403).json({
        error: `Every selected image must belong to ${assetFolder}.`,
        code: 'ASSET_OUTSIDE_FOLDER',
      })
      return
    }

    const result = (await cloudinary.api.delete_resources_by_asset_ids(
      assetIds,
      {
        resource_type: 'image',
        type: 'upload',
        invalidate: true,
      },
    )) as unknown as DeleteResourcesResult

    response.setHeader('Cache-Control', 'no-store')
    response.json({
      deleted: result.deleted ?? {},
      count: assetIds.length,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Cloudinary deletion failed.'

    console.error('Cloudinary asset deletion failed:', message)
    response.status(502).json({
      error: message,
      code: 'CLOUDINARY_DELETE_FAILED',
    })
  }
})

app.get('/api/assets', async (_request, response) => {
  if (!hasServerCredentials()) {
    response.status(503).json({
      error: 'Cloudinary server credentials are not configured.',
      code: 'CLOUDINARY_NOT_CONFIGURED',
    })
    return
  }

  try {
    const result = await cloudinary.search
      .expression(
        `resource_type:image AND asset_folder="${escapeSearchValue(assetFolder)}"`,
      )
      .with_field('context')
      .with_field('tags')
      .sort_by('created_at', 'desc')
      .max_results(100)
      .execute()

    const assets = (result.resources as SearchResource[]).map((resource) => ({
      assetId: resource.asset_id,
      publicId: resource.public_id,
      displayName:
        resource.display_name ??
        resource.public_id.split('/').slice(-1)[0] ??
        resource.public_id,
      format: resource.format,
      width: resource.width,
      height: resource.height,
      bytes: resource.bytes,
      createdAt: resource.created_at,
      secureUrl: resource.secure_url,
      folder: resource.asset_folder ?? assetFolder,
      tags: resource.tags ?? [],
      alt: getStoredAlt(resource),
    }))

    response.setHeader('Cache-Control', 'no-store')
    response.json({
      assets,
      folder: assetFolder,
      total: result.total_count ?? assets.length,
      deletionRequiresToken,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Cloudinary search failed.'

    console.error('Cloudinary asset search failed:', message)
    response.status(502).json({
      error: message,
      code: 'CLOUDINARY_SEARCH_FAILED',
    })
  }
})

export default app
