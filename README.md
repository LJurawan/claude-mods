# claude-mods

Mods for Claude Code's desktop and mobile apps.

## faerie-forest

![The crowned faerie dragon with rainbow wings flying over a forest, a log-cabin village and four forest friends](docs/dragon-light.png)

| Hatchling (5–24%) | Dark mode (50–74%) |
| --- | --- |
| ![A tiny hatchling beside its broken eggshell, with a bunny and a bird](docs/hatchling.png) | ![The glowing dragon over a moonlit forest](docs/dragon-dark.png) |

A forest and blue-sky theme with an animated backdrop that follows your plan's 5-hour usage window. A faerie dragon hatches from an egg at the start of the window and grows bigger and more fabulous as usage climbs, playing with forest friends along the way: a bunny, a bird, a hedgehog and a fox. At 99% it breathes fire on the log-cabin village and flies away. When the window resets, it starts over as an egg.

| Usage | Stage |
| --- | --- |
| 0–4% | An egg wobbles and little eyes peek out |
| 5–24% | A hatchling beside its shell, with a bunny and a bird |
| 25–49% | A young dragon hovering, and a hedgehog joins |
| 50–74% | Glowing, shimmering wings, and a fox joins |
| 75–98% | Crowned, with huge rainbow wings and a cloud of sparkles |
| 99–100% | Fire on the village, then it flies off |

The season follows your **weekly** usage window, getting colder as you near the limit:

| Weekly usage | Season |
| --- | --- |
| 0–50% | A sunny summer day |
| 51–74% | Autumn: orange and red trees, golden hills, leaves drifting down |
| 75–87% | Winter: snowy hills, snow-capped pines and roofs, gentle snowfall |
| 88–94% | A snow flurry, thicker and blown sideways |
| 95–100% | A blizzard: dense wind-driven snow under a grey sky |

In dark mode it's a moonlit forest under a starry sky. The theme only draws in the Claude desktop and mobile apps, not in a terminal. The usage stages need a Claude subscription plan, and without one the dragon stays an egg.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install faerie-forest --marketplace LJurawan/claude-mods
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install faerie-forest --marketplace LJurawan/claude-mods
```

In the desktop app, where `/plugin` doesn't run: click **+** next to the prompt box, then **Plugins**, then **Add marketplace** with `LJurawan/claude-mods`, then **Add plugin**.

## License

MIT. See [LICENSE](LICENSE).
