import { useEffect, useMemo, useState } from 'react'
import {
  AdvancedImage,
  lazyload,
  placeholder,
  responsive,
} from '@cloudinary/react'
import { fit } from '@cloudinary/url-gen/actions/resize'
import { format, quality } from '@cloudinary/url-gen/actions/delivery'
import { auto } from '@cloudinary/url-gen/qualifiers/format'
import { auto as autoQuality } from '@cloudinary/url-gen/qualifiers/quality'
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
  ScanText,
  ShieldCheck,
  Trash2,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cld } from '@/cloudinary/config'
import type { AssetLibraryResponse, LibraryAsset } from '@/types/assets'

type Filter = 'all' | 'ready' | 'missing'

interface AssetLibraryProps {
  refreshToken?: string
}

async function readApiResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? ''

  if (!contentType.includes('application/json')) {
    const fallbackMessage =
      response.status >= 500
        ? 'The deployed API function could not start. Check the Vercel function logs, environment variables, and latest deployment.'
        : 'The API returned an unexpected response.'

    throw new Error(fallbackMessage)
  }

  return (await response.json()) as T
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface AssetCardProps {
  asset: LibraryAsset
  selected: boolean
  onSelectedChange: (selected: boolean) => void
}

function AssetCard({
  asset,
  selected,
  onSelectedChange,
}: AssetCardProps) {
  const image = useMemo(
    () =>
      cld
        .image(asset.publicId)
        .resize(fit().width(1200).height(900))
        .delivery(format(auto()))
        .delivery(quality(autoQuality())),
    [asset.publicId],
  )

  return (
    <Card
      className={
        selected
          ? 'group overflow-hidden rounded-[1.6rem] border-[#5f7e4b]/45 bg-white ring-2 ring-[#5f7e4b] transition-[transform,box-shadow] duration-300 motion-reduce:transition-none'
          : 'group overflow-hidden rounded-[1.6rem] border-black/8 bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(25,30,22,.1)] motion-reduce:transform-none motion-reduce:transition-none'
      }
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-[#eeeee9]">
        <AdvancedImage
          cldImg={image}
          alt=""
          aria-hidden="true"
          width={1200}
          height={900}
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
        />
        <div
          className="absolute inset-0 bg-white/25"
          aria-hidden="true"
        />
        <AdvancedImage
          cldImg={image}
          alt={asset.alt ?? 'Image missing an accessible description.'}
          width={1200}
          height={900}
          plugins={[responsive(), placeholder({ mode: 'blur' }), lazyload()]}
          className="relative z-10 h-full w-full object-contain"
        />
        <Badge
          className={
            asset.alt
              ? 'absolute left-4 top-4 z-20 rounded-full border-white/70 bg-white/90 text-[#52703f] shadow-sm backdrop-blur'
              : 'absolute left-4 top-4 z-20 rounded-full border-white/70 bg-[#fff0e9]/95 text-[#c94625] shadow-sm backdrop-blur'
          }
        >
          {asset.alt ? (
            <CheckCircle2 className="mr-1 size-3.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="mr-1 size-3.5" aria-hidden="true" />
          )}
          {asset.alt ? 'Alt ready' : 'Needs alt text'}
        </Badge>
        <label className="absolute right-4 top-4 z-20 flex min-h-9 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3 text-xs font-medium text-black/65 shadow-sm backdrop-blur">
          <input
            type="checkbox"
            checked={selected}
            onChange={(event) => onSelectedChange(event.target.checked)}
            className="size-4 accent-[#52703f]"
          />
          Select
          <span className="sr-only">{asset.displayName}</span>
        </label>
      </div>

      <CardContent className="p-5">
        <p className="truncate text-sm font-semibold" title={asset.displayName}>
          {asset.displayName}
        </p>
        <p
          className={
            asset.alt
              ? 'mt-3 min-h-18 font-serif text-lg leading-6 text-black/72'
              : 'mt-3 min-h-18 text-sm leading-6 text-[#b54125]'
          }
        >
          {asset.alt ? `“${asset.alt}”` : 'No generated description is stored with this asset yet.'}
        </p>
        {asset.tags.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Cloudinary tags">
            {asset.tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className={
                  tag === 'autogenerated-alt'
                    ? 'rounded-full border-[#5f7e4b]/20 bg-[#eef3ea] text-[11px] text-[#52703f]'
                    : 'rounded-full border-black/8 bg-black/[.025] text-[11px] text-black/45'
                }
              >
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/6 pt-4 text-xs text-black/38">
          <span>
            {asset.width}×{asset.height} · {formatBytes(asset.bytes)}
          </span>
          <span className="uppercase">{asset.format}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function LoadingGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[0, 1, 2].map((item) => (
        <div className="overflow-hidden rounded-[1.6rem] border border-black/8 bg-white" key={item}>
          <Skeleton className="aspect-[3/2] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function AssetLibrary({ refreshToken }: AssetLibraryProps) {
  const [data, setData] = useState<AssetLibraryResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('all')
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [visibleCount, setVisibleCount] = useState(4)
  const [selectedAssetIds, setSelectedAssetIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAssets() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/assets', {
          signal: controller.signal,
          cache: 'no-store',
        })
        const body = await readApiResponse<
          | AssetLibraryResponse
          | { error?: string; code?: string }
        >(response)

        if (!response.ok) {
          throw new Error(
            'error' in body && body.error
              ? body.error
              : 'Could not load Cloudinary assets.',
          )
        }

        setData(body as AssetLibraryResponse)
      } catch (requestError) {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Could not load Cloudinary assets.',
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadAssets()
    return () => controller.abort()
  }, [refreshIndex, refreshToken])

  const assets = data?.assets ?? []
  const describedCount = assets.reduce(
    (total, asset) => total + (asset.alt ? 1 : 0),
    0,
  )
  const coverage = assets.length
    ? Math.round((describedCount / assets.length) * 100)
    : 0
  const filteredAssets = assets.filter((asset) => {
    if (filter === 'ready') return Boolean(asset.alt)
    if (filter === 'missing') return !asset.alt
    return true
  })
  const visibleAssets = filteredAssets.slice(0, visibleCount)
  const selectedCount = selectedAssetIds.size
  const allVisibleSelected =
    visibleAssets.length > 0 &&
    visibleAssets.every((asset) => selectedAssetIds.has(asset.assetId))

  const changeFilter = (value: Filter) => {
    setFilter(value)
    setVisibleCount(4)
    setSelectedAssetIds(new Set())
    setDeleteError(null)
    setDeleteMessage(null)
  }

  const toggleAsset = (assetId: string, selected: boolean) => {
    setSelectedAssetIds((current) => {
      const next = new Set(current)
      if (selected) next.add(assetId)
      else next.delete(assetId)
      return next
    })
  }

  const toggleVisibleAssets = () => {
    setSelectedAssetIds((current) => {
      const next = new Set(current)
      if (allVisibleSelected) {
        visibleAssets.forEach((asset) => next.delete(asset.assetId))
      } else {
        visibleAssets.forEach((asset) => next.add(asset.assetId))
      }
      return next
    })
  }

  const deleteSelectedAssets = async () => {
    if (!selectedCount) return

    const confirmed = window.confirm(
      `Permanently delete ${selectedCount} selected ${
        selectedCount === 1 ? 'image' : 'images'
      } from Cloudinary? This cannot be undone in the app.`,
    )
    if (!confirmed) return

    const deleteToken = data?.deletionRequiresToken
      ? (window.prompt('Enter the admin delete token for this deployment.') ??
        '')
      : ''
    if (data?.deletionRequiresToken && !deleteToken) return

    setDeleting(true)
    setDeleteError(null)
    setDeleteMessage(null)

    try {
      const response = await fetch('/api/assets', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-altelier-delete-token': deleteToken,
        },
        body: JSON.stringify({ assetIds: [...selectedAssetIds] }),
      })
      const body = await readApiResponse<{
        count?: number
        error?: string
      }>(response)

      if (!response.ok) {
        throw new Error(body.error ?? 'Could not delete the selected images.')
      }

      const deletedCount = body.count ?? selectedCount
      setSelectedAssetIds(new Set())
      setVisibleCount(4)
      setDeleteMessage(
        `${deletedCount} ${
          deletedCount === 1 ? 'image was' : 'images were'
        } deleted from Cloudinary.`,
      )
      setRefreshIndex((index) => index + 1)
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Could not delete the selected images.',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section id="asset-library" className="border-y border-black/8 bg-[#eef1ea]">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-3xl">
            <Badge className="rounded-full border-[#5c7c49]/20 bg-[#dfe9d8] text-[#36522a]">
              <ShieldCheck className="mr-1.5 size-3.5" aria-hidden="true" />
              Accessibility library
            </Badge>
            <h2 className="mt-5 font-serif text-4xl leading-[1.02] tracking-[-0.05em] sm:text-6xl">
              Every uploaded image.
              <span className="block italic text-[#5f7e4b]">Every missing word, visible.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-black/56">
              This is the point of the demo: assets are read back from Cloudinary
              with their centralized alt metadata, so gaps can be found and fixed
              before a blog post ships.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-32 rounded-2xl border border-black/8 bg-white/65 p-4">
              <p className="text-xs uppercase tracking-[.14em] text-black/38">Images</p>
              <p className="mt-2 font-serif text-3xl">{assets.length}</p>
            </div>
            <div className="min-w-32 rounded-2xl border border-black/8 bg-white/65 p-4">
              <p className="text-xs uppercase tracking-[.14em] text-black/38">Coverage</p>
              <p className="mt-2 font-serif text-3xl">{coverage}%</p>
            </div>
          </div>
        </div>

        <div className="my-10 flex flex-col justify-between gap-4 border-y border-black/8 py-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2" aria-label="Filter assets">
            {(
              [
                ['all', `All ${assets.length}`],
                ['ready', `Alt ready ${describedCount}`],
                ['missing', `Missing ${assets.length - describedCount}`],
              ] as const
            ).map(([value, label]) => (
              <Button
                key={value}
                size="sm"
                variant={filter === value ? 'default' : 'outline'}
                className={
                  filter === value
                    ? 'rounded-full bg-[#182217] text-white'
                    : 'rounded-full border-black/10 bg-white/55'
                }
                onClick={() => changeFilter(value)}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm text-black/45">
            <FolderOpen className="size-4" aria-hidden="true" />
            <code>{data?.folder ?? 'altelier-blog'}</code>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => setRefreshIndex((index) => index + 1)}
              aria-label="Refresh Cloudinary assets"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {!loading && !error && filteredAssets.length ? (
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-black/8 bg-white/55 p-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="rounded-full bg-white"
                onClick={toggleVisibleAssets}
              >
                {allVisibleSelected ? 'Clear shown' : 'Select shown'}
              </Button>
              <span className="text-sm text-black/48" aria-live="polite">
                {selectedCount
                  ? `${selectedCount} selected`
                  : `Showing ${visibleAssets.length} of ${filteredAssets.length}`}
              </span>
            </div>
            <Button
              size="sm"
              variant="destructive"
              className="rounded-full"
              disabled={!selectedCount || deleting}
              onClick={() => void deleteSelectedAssets()}
            >
              {deleting ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              {deleting
                ? 'Deleting…'
                : `Delete selected${selectedCount ? ` (${selectedCount})` : ''}`}
            </Button>
          </div>
        ) : null}

        {deleteError ? (
          <p
            className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            {deleteError}
          </p>
        ) : null}
        {deleteMessage ? (
          <p
            className="mb-5 rounded-2xl border border-[#5f7e4b]/20 bg-[#eef3ea] p-4 text-sm text-[#436333]"
            aria-live="polite"
          >
            {deleteMessage}
          </p>
        ) : null}

        {loading ? <LoadingGrid /> : null}

        {!loading && error ? (
          <div className="rounded-3xl border border-[#e6a795] bg-[#fff5f1] p-8 text-center">
            <AlertCircle className="mx-auto size-7 text-[#c94625]" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-2xl">The Cloudinary library is not connected yet</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-black/55">
              {error}
            </p>
            <p className="mt-4 text-sm font-medium">
              {import.meta.env.PROD ? (
                <>
                  Add the Cloudinary server credentials in Vercel, then redeploy
                  the project.
                </>
              ) : (
                <>
                  Add the server-only Cloudinary API key and secret to{' '}
                  <code>.env</code>, then restart the app.
                </>
              )}
            </p>
          </div>
        ) : null}

        {!loading && !error && filteredAssets.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {visibleAssets.map((asset) => (
              <AssetCard
                asset={asset}
                key={asset.assetId}
                selected={selectedAssetIds.has(asset.assetId)}
                onSelectedChange={(selected) =>
                  toggleAsset(asset.assetId, selected)
                }
              />
            ))}
          </div>
        ) : null}

        {!loading && !error && filteredAssets.length > 4 ? (
          <div className="mt-8 flex justify-center">
            {visibleCount < filteredAssets.length ? (
              <Button
                variant="outline"
                className="rounded-full bg-white/70 px-6"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + 4, filteredAssets.length),
                  )
                }
              >
                Show more
                <span className="text-black/40">
                  ({filteredAssets.length - visibleAssets.length} remaining)
                </span>
              </Button>
            ) : (
              <Button
                variant="ghost"
                className="rounded-full"
                onClick={() => {
                  setVisibleCount(4)
                  setSelectedAssetIds(new Set())
                }}
              >
                Show latest 4
              </Button>
            )}
          </div>
        ) : null}

        {!loading && !error && !filteredAssets.length ? (
          <div className="rounded-3xl border border-dashed border-black/15 bg-white/45 p-12 text-center">
            {assets.length ? (
              <ScanText className="mx-auto size-8 text-[#5f7e4b]" aria-hidden="true" />
            ) : (
              <ImageIcon className="mx-auto size-8 text-[#5f7e4b]" aria-hidden="true" />
            )}
            <h3 className="mt-4 font-serif text-2xl">
              {assets.length ? 'No images match this filter' : 'Your folder is ready for its first image'}
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-black/50">
              {assets.length
                ? 'Choose another status to continue reviewing the accessibility library.'
                : 'Upload an image below, then return here to see it with its Cloudinary-generated alt text.'}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}
