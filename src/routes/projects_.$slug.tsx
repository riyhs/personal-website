import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Suspense, lazy } from 'react'

import { DigitDemo } from '../components/DigitDemo'
import { GridBackdrop } from '../components/GridBackdrop'
import { getButtonClasses } from '../components/ui/button'
import { cn } from '../lib/utils'
import { projectShotTransition, spotlightProjects } from '../data/projects'
import type { ProjectHighlight } from '../data/projects'

// Each demo is its own chunk so a project page only downloads the one it renders
const TaskbarDemo = lazy(() =>
  import('../components/TaskbarDemo').then((module) => ({ default: module.TaskbarDemo })),
)

export const Route = createFileRoute('/projects_/$slug')({
  loader: ({ params }) => {
    const project = spotlightProjects.find((item) => item.slug === params.slug)
    if (!project) {
      throw notFound()
    }
    return { project }
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {}
    }
    const { project } = loaderData
    const url = `https://riyaldi.dev/projects/${params.slug}`
    const title = `${project.title} - Riyaldi Hasan Setiawan`
    return {
      meta: [
        { title },
        { name: 'description', content: project.description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: project.description },
        { property: 'og:url', content: url },
        { property: 'og:type', content: 'article' },
        { property: 'og:image', content: `https://riyaldi.dev${project.thumbnail}` },
        { property: 'og:image:alt', content: project.title },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: project.description },
        { name: 'twitter:image', content: `https://riyaldi.dev${project.thumbnail}` },
      ],
      links: [{ rel: 'canonical', href: url }],
    }
  },
  component: ProjectDetailPage,
})

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-[rgb(var(--foreground)/0.6)]">{label}</dt>
      <dd className="text-[rgb(var(--foreground)/0.85)]">{value}</dd>
    </div>
  )
}

function DetailList({ items }: { items: ProjectHighlight[] }) {
  return (
    <dl className="mt-5 space-y-4">
      {items.map((item) => (
        <div key={item.title}>
          <dt className="text-base font-semibold">{item.title}</dt>
          <dd className="mt-1 text-base leading-relaxed text-[rgb(var(--reading-foreground))]">
            {item.text}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function ProjectDetailPage() {
  const { project } = Route.useLoaderData()

  return (
    <article className="pb-20">
      <GridBackdrop>
        <header className="relative mx-auto w-full max-w-4xl px-5 pt-16 pb-10 sm:pt-20 sm:pb-12">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm text-[rgb(var(--foreground)/0.65)] transition-colors hover:text-[rgb(var(--foreground))]"
          >
            <ArrowLeft size={16} aria-hidden="true" /> All projects
          </Link>
          <h1 className="mt-8 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 text-[1.125rem] leading-relaxed text-[rgb(var(--reading-foreground))]">
            {project.description}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {project.links.map((link) => {
              const primary = link.primary ?? project.links.length === 1
              return (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    getButtonClasses(primary ? 'default' : 'outline', 'md'),
                    'gap-1.5 px-4 py-2 text-sm',
                  )}
                >
                  {link.label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )
            })}
            {project.writeup && (
              <Link
                to="/blog/$slug"
                params={{ slug: project.writeup.slug }}
                className={cn(
                  getButtonClasses('outline', 'md'),
                  'gap-1.5 px-4 py-2 text-sm',
                )}
              >
                {project.writeup.label}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-[rgb(var(--foreground)/0.1)] pt-5 text-sm">
            {project.role && <MetaItem label="Role" value={project.role} />}
            <MetaItem label="Platform" value={project.platform} />
            <MetaItem label="Year" value={project.year} />
            <MetaItem label="Stack" value={project.stack.join(' · ')} />
          </dl>
        </header>
      </GridBackdrop>

      <div className="mx-auto w-full max-w-4xl px-5">
        {/* First large element on the page (LCP), so fetch it ahead of other images. It
            has no entrance of its own: the view transition morphs the thumbnail into it,
            and a fading target would morph into nothing */}
        {project.mods ? (
          <section aria-labelledby="mods-heading">
            <h2 id="mods-heading" className="text-2xl font-semibold tracking-tight">
              The mods
            </h2>
            <div className="mt-8 space-y-14">
              {project.mods.map((mod, index) => (
                <section key={mod.name} aria-labelledby={`mod-${index}`}>
                  <h3 id={`mod-${index}`} className="text-[1.25rem] font-semibold leading-snug tracking-tight">
                    {mod.name}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[rgb(var(--reading-foreground))]">
                    {mod.summary}
                  </p>
                  <img
                    src={mod.image}
                    alt={mod.imageAlt}
                    width={1600}
                    height={1000}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : undefined}
                    className="mt-5 aspect-[16/10] w-full rounded-2xl border border-[rgb(var(--foreground)/0.1)] object-cover"
                  />
                  <DetailList items={mod.details} />
                </section>
              ))}
            </div>
            {project.modsNote && (
              <p className="mt-12 border-t border-[rgb(var(--foreground)/0.1)] pt-5 text-sm leading-relaxed text-[rgb(var(--foreground)/0.65)]">
                {project.modsNote}
              </p>
            )}
          </section>
        ) : (
          <img
            src={project.thumbnail}
            alt={`${project.title} screenshot`}
            width={1280}
            height={720}
            fetchPriority="high"
            style={{ viewTransitionName: projectShotTransition(project.slug) }}
            className="aspect-video w-full rounded-2xl border border-[rgb(var(--foreground)/0.1)] object-cover"
          />
        )}

        {project.demo === 'digit' && <DigitDemo />}

        {project.demo === 'taskbar' && (
          <Suspense
            fallback={
              <section className="dashed-rule mt-16 min-h-[480px] pt-10">
                <p className="text-sm text-[rgb(var(--foreground)/0.6)]">Loading demo…</p>
              </section>
            }
          >
            <TaskbarDemo />
          </Suspense>
        )}

        {project.highlights && (
          <section className="dashed-rule mt-16 pt-10" aria-labelledby="highlights-heading">
            <h2 id="highlights-heading" className="text-2xl font-semibold tracking-tight">
              Highlights
            </h2>
            <DetailList items={project.highlights} />
          </section>
        )}
      </div>
    </article>
  )
}
