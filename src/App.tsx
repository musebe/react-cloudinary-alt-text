import { useMemo, useState } from 'react'
import {
  AdvancedImage,
  lazyload,
  placeholder,
  responsive,
} from '@cloudinary/react'
import { fill } from '@cloudinary/url-gen/actions/resize'
import { format, quality } from '@cloudinary/url-gen/actions/delivery'
import { auto } from '@cloudinary/url-gen/qualifiers/format'
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity'
import { auto as autoQuality } from '@cloudinary/url-gen/qualifiers/quality'
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cloud,
  Code2,
  FileImage,
  ImagePlus,
  ScanText,
  Sparkles,
  Upload,
  WandSparkles,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cld, uploadPreset } from '@/cloudinary/config'
import { UploadWidget } from '@/cloudinary/UploadWidget'
import type { CloudinaryUploadResult } from '@/cloudinary/UploadWidget'

const sampleAlt =
  'A cyclist wearing a helmet rides along a sunlit road bordered by green trees.'

const workflow = [
  {
    icon: Upload,
    step: '01',
    title: 'Upload once',
    copy: 'Send local files, camera shots, or image URLs through Cloudinary’s Upload Widget.',
  },
  {
    icon: WandSparkles,
    step: '02',
    title: 'Describe with AI',
    copy: 'Cloudinary AI captioning analyzes the scene and writes a concise description.',
  },
  {
    icon: ScanText,
    step: '03',
    title: 'Ship accessible',
    copy: 'The description lives with the asset as alt metadata and renders in React.',
  },
]

const codeLines = [
  '<AdvancedImage',
  '  cldImg={articleImage}',
  '  alt={asset.context.custom.alt}',
  '  plugins={[responsive(), lazyload()]}',
  '/>',
]

function App() {
  const [uploadedAsset, setUploadedAsset] =
    useState<CloudinaryUploadResult | null>(null)

  const articleImage = useMemo(() => {
    const publicId = uploadedAsset?.public_id ?? 'samples/people/bicycle'

    return cld
      .image(publicId)
      .resize(fill().width(1200).height(800).gravity(autoGravity()))
      .delivery(format(auto()))
      .delivery(quality(autoQuality()))
  }, [uploadedAsset])

  const handleUploadSuccess = (asset: CloudinaryUploadResult) => {
    setUploadedAsset(asset)
  }

  const scrollToDemo = () => {
    document.querySelector('#live-demo')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen overflow-hidden bg-[#f7f6f2] text-[#171713]">
        <header className="border-b border-black/8">
          <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 lg:px-8">
            <a className="flex items-center gap-2.5" href="#" aria-label="Altelier home">
              <span className="grid size-9 place-items-center rounded-xl bg-[#171713] text-white">
                <ScanText className="size-4.5" aria-hidden="true" />
              </span>
              <span className="font-semibold tracking-[-0.03em]">altelier</span>
            </a>

            <nav className="hidden items-center gap-7 text-sm text-black/60 md:flex" aria-label="Primary">
              <a className="transition-colors hover:text-black" href="#workflow">How it works</a>
              <a className="transition-colors hover:text-black" href="#live-demo">Live demo</a>
              <a
                className="inline-flex items-center gap-1 transition-colors hover:text-black"
                href="https://cloudinary.com/documentation/accessible_media_images"
                target="_blank"
                rel="noreferrer"
              >
                Docs <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </nav>

            <Button className="rounded-full bg-[#171713] px-5 text-white hover:bg-[#171713]/85" onClick={scrollToDemo}>
              Try the demo
            </Button>
          </div>
        </header>

        <main>
          <section className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.06fr_.94fr] lg:px-8 lg:pb-28 lg:pt-24">
            <div className="relative z-10 flex flex-col justify-center">
              <Badge className="mb-7 w-fit rounded-full border-[#5c7c49]/20 bg-[#e4eddc] px-3 py-1.5 text-[#36522a]">
                <Sparkles className="mr-1.5 size-3.5" aria-hidden="true" />
                Cloudinary AI + React
              </Badge>

              <h1 className="max-w-3xl font-serif text-[clamp(3.7rem,8vw,7rem)] leading-[.84] tracking-[-0.065em]">
                Every image
                <span className="block italic text-[#5f7e4b]">deserves words.</span>
              </h1>

              <p className="mt-8 max-w-xl text-lg leading-8 text-black/58">
                Upload an image. Cloudinary AI understands the scene, writes useful alt
                text, and keeps it beside the asset—ready for every screen reader and
                every React render.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="h-12 rounded-full bg-[#ff5c35] px-6 text-white shadow-[0_12px_30px_rgba(255,92,53,.22)] hover:bg-[#e94d28]"
                  onClick={scrollToDemo}
                >
                  <ImagePlus className="size-4.5" aria-hidden="true" />
                  Upload an image
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-full border-black/12 bg-white/60 px-6 hover:bg-white"
                  onClick={() =>
                    document
                      .querySelector('#workflow')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  See how it works
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-black/52">
                {['No separate database', 'Responsive delivery', 'WCAG-minded'].map((item) => (
                  <span className="inline-flex items-center gap-2" key={item}>
                    <span className="grid size-5 place-items-center rounded-full bg-[#e4eddc] text-[#436333]">
                      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative min-h-[560px]">
              <div className="absolute -right-24 -top-24 size-80 rounded-full bg-[#ffcfb7]/45 blur-3xl" />
              <div className="absolute -bottom-16 -left-12 size-64 rounded-full bg-[#c6dbba]/50 blur-3xl" />

              <div className="absolute inset-x-4 top-6 rotate-[2.5deg] rounded-[2.2rem] border border-black/7 bg-[#dce8d4] p-3 shadow-[0_35px_90px_rgba(36,49,28,.15)] sm:inset-x-12">
                <div className="overflow-hidden rounded-[1.65rem] bg-[#d9ddd3]">
                  <AdvancedImage
                    cldImg={articleImage}
                    alt={uploadedAsset ? 'Recently uploaded Cloudinary image' : sampleAlt}
                    width={1200}
                    height={800}
                    plugins={[
                      responsive(),
                      placeholder({ mode: 'blur' }),
                      lazyload(),
                    ]}
                    className="aspect-[4/3] h-full w-full object-cover"
                  />
                </div>
              </div>

              <Card className="absolute bottom-2 left-0 right-7 border-white/80 bg-white/92 shadow-[0_20px_70px_rgba(20,25,17,.16)] backdrop-blur sm:left-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-[#5f7e4b]">
                      <Sparkles className="size-4" aria-hidden="true" />
                      AI-generated alt text
                    </div>
                    <Badge variant="secondary" className="rounded-full bg-[#eef3ea] text-[#52703f]">
                      <CheckCircle2 className="mr-1 size-3.5" aria-hidden="true" />
                      Ready
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-serif text-xl leading-7 tracking-[-0.02em]">
                    “{sampleAlt}”
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-black/42">
                    <Cloud className="size-3.5" aria-hidden="true" />
                    Stored as <code className="rounded bg-black/5 px-1.5 py-0.5">context.custom.alt</code>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section id="workflow" className="border-y border-black/8 bg-white/55">
            <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
              <div className="mb-12 max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[.18em] text-[#ff5c35]">
                  One media pipeline
                </p>
                <h2 className="mt-3 font-serif text-4xl tracking-[-0.045em] sm:text-5xl">
                  From upload to accessible in seconds.
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {workflow.map(({ icon: Icon, step, title, copy }) => (
                  <Card className="group border-black/8 bg-[#faf9f6] transition-transform duration-300 hover:-translate-y-1" key={step}>
                    <CardHeader>
                      <div className="mb-8 flex items-center justify-between">
                        <span className="grid size-11 place-items-center rounded-2xl bg-[#e8efe3] text-[#51713d]">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs text-black/30">{step}</span>
                      </div>
                      <CardTitle className="font-serif text-2xl">{title}</CardTitle>
                      <CardDescription className="pt-2 text-[15px] leading-6 text-black/52">
                        {copy}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section id="live-demo" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr]">
              <div className="flex flex-col justify-between rounded-[2rem] bg-[#182217] p-7 text-white sm:p-9">
                <div>
                  <Badge className="rounded-full bg-white/10 text-[#cfddc7]">
                    <Code2 className="mr-1.5 size-3.5" aria-hidden="true" />
                    React output
                  </Badge>
                  <h2 className="mt-6 max-w-md font-serif text-4xl leading-[1.04] tracking-[-0.045em] sm:text-5xl">
                    The image and its meaning travel together.
                  </h2>
                  <p className="mt-5 max-w-md leading-7 text-white/58">
                    Cloudinary handles the responsive crop, automatic format, quality,
                    and the alt metadata. Your component stays pleasantly small.
                  </p>
                </div>

                <div className="mt-12 overflow-x-auto rounded-2xl border border-white/8 bg-black/20 p-5 font-mono text-[13px] leading-6 text-[#d7e4d0]">
                  {codeLines.map((line, index) => (
                    <div key={line}>
                      <span className="mr-4 inline-block w-4 select-none text-right text-white/20">
                        {index + 1}
                      </span>
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              <Card className="overflow-hidden rounded-[2rem] border-black/8 bg-white shadow-[0_25px_80px_rgba(32,35,27,.08)]">
                <CardHeader className="border-b border-black/6 p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <CardTitle className="font-serif text-3xl tracking-[-0.035em]">
                        Try it with your image
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Local file, camera, or URL—all stored in Cloudinary.
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="w-fit rounded-full border-[#ff5c35]/25 bg-[#fff2ed] text-[#c94625]">
                      <span className="mr-1.5 size-1.5 rounded-full bg-[#ff5c35]" />
                      {uploadPreset ? 'Upload ready' : 'Setup needed'}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-6 sm:p-8">
                  {uploadPreset ? (
                    <div className="rounded-3xl border border-dashed border-[#5f7e4b]/35 bg-[#f5f8f2] p-10 text-center">
                      <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-[#e2ecdc] text-[#51713d]">
                        <ImagePlus className="size-6" aria-hidden="true" />
                      </span>
                      <p className="mb-5 font-medium">Choose an image to begin</p>
                      <UploadWidget
                        onUploadSuccess={handleUploadSuccess}
                        buttonText="Open upload widget"
                        className="inline-flex h-11 items-center justify-center rounded-full bg-[#ff5c35] px-6 text-sm font-medium text-white hover:bg-[#e94d28]"
                      />
                    </div>
                  ) : (
                    <div className="rounded-3xl border border-dashed border-black/12 bg-[#faf9f6] p-7 sm:p-9">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#fff0e9] text-[#e6502c]">
                          <FileImage className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-semibold">Add your Cloudinary upload preset</h3>
                          <p className="mt-2 max-w-xl text-sm leading-6 text-black/52">
                            The visual demo is running against Cloudinary’s public demo
                            cloud. Add your cloud name and unsigned preset to enable your
                            own uploads in the next checkpoint.
                          </p>
                          <div className="mt-5 rounded-xl bg-[#171713] p-4 font-mono text-xs leading-6 text-white/75">
                            <div>VITE_CLOUDINARY_CLOUD_NAME=your-cloud</div>
                            <div>VITE_CLOUDINARY_UPLOAD_PRESET=your-preset</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator className="my-7" />

                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    {[
                      ['Format', 'Auto (AVIF/WebP)'],
                      ['Quality', 'Content-aware'],
                      ['Crop', 'AI gravity'],
                    ].map(([label, value]) => (
                      <div className="rounded-xl bg-black/[.025] p-4" key={label}>
                        <p className="text-xs text-black/40">{label}</p>
                        <p className="mt-1.5 font-medium">{value}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </main>

        <footer className="border-t border-black/8">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-black/45 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <p>Built for an accessible web with React + Cloudinary AI.</p>
            <p>Step 1 · Experience foundation</p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  )
}

export default App
