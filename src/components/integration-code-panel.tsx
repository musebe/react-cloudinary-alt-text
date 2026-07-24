import { useMemo, useState } from 'react'
import { Check, Code2, Copy } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type Environment = 'react' | 'html' | 'vue' | 'json'

interface IntegrationCodePanelProps {
  publicId: string
  alt: string
  isLiveAsset: boolean
}

const environments: { id: Environment; label: string }[] = [
  { id: 'react', label: 'React' },
  { id: 'html', label: 'HTML' },
  { id: 'vue', label: 'Vue' },
  { id: 'json', label: 'CMS' },
]

function escapeAttribute(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
}

function buildDeliveryUrl(cloudName: string, publicId: string) {
  const encodedPublicId = publicId
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')

  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fit,w_1600,h_1200/f_auto/q_auto/${encodedPublicId}`
}

export function IntegrationCodePanel({
  publicId,
  alt,
  isLiveAsset,
}: IntegrationCodePanelProps) {
  const [environment, setEnvironment] = useState<Environment>('react')
  const [copied, setCopied] = useState(false)
  const cloudName =
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your-cloud-name'

  const samples = useMemo<Record<Environment, string>>(() => {
    const deliveryUrl = buildDeliveryUrl(cloudName, publicId)
    const safeAlt = escapeAttribute(alt)
    const altLiteral = JSON.stringify(alt)

    return {
      react: `const articleImage = cld
  .image('${publicId}')
  .resize(fit().width(1600).height(1200))
  .delivery(format(auto()))
  .delivery(quality(autoQuality()))

<AdvancedImage
  cldImg={articleImage}
  alt={${altLiteral}}
  plugins={[responsive(), placeholder({ mode: 'blur' }), lazyload()]}
/>`,
      html: `<img
  src="${deliveryUrl}"
  alt="${safeAlt}"
  width="1600"
  height="1200"
  loading="lazy"
/>`,
      vue: `<script setup>
import { AdvancedImage } from '@cloudinary/vue'

const image = cld.image('${publicId}')
const alt = ${altLiteral}
</script>

<template>
  <AdvancedImage :cld-img="image" :alt="alt" />
</template>`,
      json: JSON.stringify(
        {
          publicId,
          alt,
          delivery: {
            url: deliveryUrl,
            width: 1600,
            height: 1200,
          },
        },
        null,
        2,
      ),
    }
  }, [alt, cloudName, publicId])

  const copyCode = async () => {
    await navigator.clipboard.writeText(samples[environment])
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="rounded-[2rem] border border-black/8 bg-white p-5 shadow-[0_18px_55px_rgba(32,35,27,.06)] sm:p-7">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <Badge className="rounded-full border-[#5c7c49]/20 bg-[#e4eddc] text-[#36522a]">
            <Code2 className="mr-1.5 size-3.5" aria-hidden="true" />
            Implementation handoff
          </Badge>
          <h2 className="mt-4 text-balance font-serif text-3xl leading-[1.02] tracking-[-0.04em] sm:text-4xl">
            The image and its meaning travel together.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-black/48 sm:text-base">
            Pick a target and copy production-ready output using the current
            asset and its saved description.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-black/8 bg-[#faf9f6] px-3 py-1.5 text-xs text-black/48">
          <span
            className={`size-1.5 rounded-full ${isLiveAsset ? 'bg-[#6f9857]' : 'bg-black/25'}`}
          />
          {isLiveAsset ? 'Using your upload' : 'Sample asset'}
        </span>
      </div>

      <div className="mt-6 min-w-0">
        <div
          className="mb-3 grid grid-cols-4 gap-1 rounded-xl bg-[#eef1ea] p-1"
          aria-label="Choose integration environment"
        >
          {environments.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={environment === item.id}
              className={
                environment === item.id
                  ? 'h-10 touch-manipulation rounded-lg bg-[#182217] px-2 text-sm font-medium text-white transition-colors focus-visible:ring-2 focus-visible:ring-[#5f7e4b] focus-visible:outline-none'
                  : 'h-10 touch-manipulation rounded-lg px-2 text-sm font-medium text-black/50 transition-colors hover:bg-white/70 hover:text-black focus-visible:ring-2 focus-visible:ring-[#5f7e4b] focus-visible:outline-none'
              }
              onClick={() => setEnvironment(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative h-[21rem] overflow-hidden rounded-2xl border border-[#263724] bg-[#101a10] shadow-inner sm:h-[23rem]">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="absolute right-3 top-3 z-10 rounded-full bg-white/10 text-white/75 hover:bg-white/15 hover:text-white"
            onClick={() => void copyCode()}
            aria-label={`Copy ${environment} example`}
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
          </Button>
          <pre className="h-full overflow-auto p-5 pt-16 font-mono text-[12px] leading-6 text-[#d7e4d0] sm:p-6 sm:pt-16 sm:text-[13px]">
            <code>{samples[environment]}</code>
          </pre>
        </div>
      </div>
    </div>
  )
}
