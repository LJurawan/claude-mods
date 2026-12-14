import type { Register, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { altFor, sceneFor, type Season, seasonFor, type Stage, stageFor } from './scene'

// Fresh leaf-green by day under a blue sky, deep pine forest by night.
const { theme, problems } = makeColors({
  label: 'Forest sky',
  roles: { accent: '#2f7fc1', danger: '#c8443a', success: '#3f8f4a', warning: '#d39a1c', pro: '#7a5bb5' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e3eee5',
        'surface-1': '#ebf3ec',
        'surface-2': '#f3f8f3',
        'text-primary': '#15251b',
        'text-secondary': '#33503e',
        'text-muted': '#4a6555',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f1a16',
        'surface-1': '#16231e',
        'surface-2': '#1c2a24',
        'surface-3': '#21302a',
        'text-primary': '#e6f2ea',
        'text-secondary': '#c2d6c9',
        'text-muted': '#9db5a6',
      },
    },
  },
})

// The scene name carries the stage (5-hour window) and the season (weekly
// window), so the Backdrop hook knows what to draw.
type View = { stage: Stage; season: Season }

function sceneName(v: View): string {
  return `dragon-${v.stage}-${v.season}`
}

function lookFor(v: View): ThemeSetArgs {
  return {
    colors: theme,
    backdrop: { scene: sceneName(v), glass: { blur: 18, opacity: 0.62 } },
  }
}

function percentOf(limits: readonly SessionRateLimit[], kind: string): number | undefined {
  return limits.find(l => l.kind === kind)?.percentUsed
}

function viewFor(limits: readonly SessionRateLimit[]): View {
  return {
    stage: stageFor(percentOf(limits, "five_hour")),
    season: seasonFor(percentOf(limits, "seven_day")),
  }
}

// Drawn once per scene and kept, since each scene never changes.
const drawn = new Map<string, string>()

function sceneSource(v: View): string {
  const key = sceneName(v)
  let source = drawn.get(key)

  if (source === undefined) {
    source = sceneFor(v.stage, v.season)
    drawn.set(key, source)
  }

  return source
}

export const register: Register = on => {
  let current: string | undefined

  on("session.start", async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }

    const usage = await $.session.usage()
    const view = viewFor(usage.rateLimits)
    current = sceneName(view)
    const set = await $.theme.set(lookFor(view))

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  // Usage moved a whole point: redraw when the stage or the season changes.
  on("session.measure", async ($, e, next) => {
    if (e.changed.includes("rateLimits")) {
      const view = viewFor(e.rateLimits)

      if (sceneName(view) !== current) {
        current = sceneName(view)
        try {
          await $.theme.set(lookFor(view))
        } catch (error) {
          $.ui.log(String(error))
        }
      }
    }

    return next(e)
  })

  on("ui.render", { component: "Backdrop" }, ($, e, next) => {
    if (e.surface !== "desktop" && e.surface !== "mobile") {
      return next(e)
    }

    const match = /^dragon-([0-5])(?:-([0-4]))?$/.exec(e.props.scene)

    if (match === null) {
      return next(e)
    }

    const view: View = { stage: Number(match[1]) as Stage, season: Number(match[2] ?? 0) as Season }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={sceneSource(view)} alt={altFor(view.stage, view.season)} isInteractive={false} />
  })
}
