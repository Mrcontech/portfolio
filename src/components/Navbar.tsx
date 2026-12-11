import { useEffect, useState } from 'react'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { Logo } from './Logo'

const navItems = [
  { index: '01', label: 'Experience', short: 'work', id: 'experience' },
  { index: '02', label: 'Projects', short: 'builds', id: 'projects' },
  { index: '03', label: 'Connect', short: 'hello', id: 'connect' },
]

/** Which section is in view: 'top' near the start, otherwise a navItems id. */
function useActiveSection() {
  const [active, setActive] = useState('top')

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 160) setActive('top')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((s): s is HTMLElement => s !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible && window.scrollY >= 160) setActive(visible.target.id)
      },
      { rootMargin: '-24% 0px -58% 0px', threshold: [0, 0.15, 0.4] },
    )
    sections.forEach((s) => observer.observe(s))

    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return [active, setActive] as const
}


/** Live Lagos time, refreshed every 20s. */
function useLagosClock() {
  const read = () => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date())
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
    const m = parts.find((p) => p.type === 'minute')?.value ?? '00'
    return { time: `${String(h).padStart(2, '0')}:${m}`, night: h >= 20 || h < 6 }
  }
  const [now, setNow] = useState(read)
  useEffect(() => {
    const id = setInterval(() => setNow(read()), 20_000)
    return () => clearInterval(id)
  }, [])
  return now
}

/**
 * Site navbar: a thin terminal-style status line. Shows the section in view
 * as a path and the live Lagos time; the dot reads 'shipping' after 8pm.
 * Its bottom edge is a tick ruler whose marker tracks scroll progress.
 */
export function Navbar() {
  const [active, setActive] = useActiveSection()
  const progress = useScrollProgress()
  const { time, night } = useLagosClock()

  return (
    <>
      <div aria-hidden="true" className="h-11" />
      <header className="fixed inset-x-0 top-0 z-[180] bg-background/85 backdrop-blur-md">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-11 w-[92vw] items-center justify-between gap-3 font-mono text-[11px] sm:w-[calc(50vw+48px)] sm:text-xs"
        >
          <a href="#top" onClick={() => setActive('top')} className="flex items-center gap-2 text-foreground">
            <Logo night={night} className="size-[22px] shrink-0" />
            <span>mrcontech</span>
            <span className="hidden text-muted-foreground min-[420px]:inline">
              — {night ? 'shipping' : 'online'}
            </span>
          </a>

          <div className="flex items-center gap-3 sm:gap-5">
            {navItems.map((item) => {
              const on = active === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActive(item.id)}
                  aria-current={on ? 'location' : undefined}
                  className={`relative py-1 transition-colors ${
                    on ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span className="text-muted-foreground/60">~/</span>
                  {item.short}
                  <span
                    className={`absolute inset-x-0 -bottom-px h-px origin-left bg-foreground transition-transform duration-500 ease-[var(--expo-out)] ${
                      on ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              )
            })}
          </div>

          <span className="hidden tabular-nums text-muted-foreground md:inline">
            {time} WAT · {night ? 'night' : 'day'}
          </span>
        </nav>

        {/* ruler edge + scroll marker */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2">
          <div
            className="absolute inset-x-0 bottom-0 h-1"
            style={{ backgroundImage: 'repeating-linear-gradient(90deg, var(--color-muted-foreground) 0 1px, transparent 1px 8px)', opacity: 0.3 }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-2"
            style={{ backgroundImage: 'repeating-linear-gradient(90deg, var(--color-muted-foreground) 0 1px, transparent 1px 80px)', opacity: 0.6 }}
          />
          <div className="absolute inset-x-0 bottom-0 h-px bg-border" />
          <div
            className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[#a6c9a9] to-[#8da7ff]"
            style={{ width: `${progress * 100}%` }}
          />
          <span
            className="absolute -bottom-px h-3 w-0.5 -translate-x-1/2 rounded-full bg-[#8da7ff]"
            style={{ left: `${progress * 100}%` }}
          />
        </div>
      </header>
    </>
  )
}
