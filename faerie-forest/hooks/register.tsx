import type { Register, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { ALT, sceneFor, type Stage, stageFor } from './scene'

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

// The scene's name carries the stage, so the Backdrop hook knows what to draw.
function lookFor(stage: Stage): ThemeSetArgs {
  return {
    colors: theme,
    backdrop: { scene: `dragon-${stage}`, glass: { blur: 18, opacity: 0.62 } },
  }
}

function fiveHourPercent(limits: readonly SessionRateLimit[]): number | undefined {
  return limits.find(l => l.kind === 'five_hour')?.percentUsed
}

// Drawn once per stage and kept, since each scene never changes.
const drawn = new Map<Stage, string>()

function sceneSource(stage: Stage): string {
  let source = drawn.get(stage)

  if (source === undefined) {
    source = sceneFor(stage)
    drawn.set(stage, source)
  }

  return source
}

export const register: Register = on => {
  let current: Stage | undefined

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }

    const usage = await $.session.usage()
    current = stageFor(fiveHourPercent(usage.rateLimits))
    const set = await $.theme.set(lookFor(current))

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  // Usage moved a whole point: move the dragon on when it crosses a stage.
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      const stage = stageFor(fiveHourPercent(e.rateLimits))

      if (stage !== current) {
        current = stage
        try {
          await $.theme.set(lookFor(stage))
        } catch (error) {
          $.ui.log(String(error))
        }
      }
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const match = /^dragon-([0-5])$/.exec(e.props.scene)

    if (match === null) {
      return next(e)
    }

    const stage = Number(match[1]) as Stage
    const { Svg } = $.ui.resolve(e)

    return <Svg source={sceneSource(stage)} alt={ALT[stage]} isInteractive={false} />
  })
}
