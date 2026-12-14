import { expect, test } from 'claude-code/testing'

import { seasonFor, stageFor } from '../hooks/scene'

test('5-hour usage maps to the six dragon stages', () => {
  expect([0, 4, 5, 24, 25, 50, 75, 98.9, 99, 100, 104].map(stageFor)).toEqual([0, 0, 1, 1, 2, 3, 4, 4, 5, 5, 5])
  expect(stageFor(undefined)).toBe(0)
})

test('weekly usage maps to the seasons', () => {
  expect([0, 50, 50.5, 74.9, 75, 87.9, 88, 94.9, 95, 100].map(seasonFor)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4])
  expect(seasonFor(undefined)).toBe(0)
})

const MOUNT = { plugin: 'faerie-forest', surface: 'desktop', component: 'Backdrop' } as const

for (const scene of ['dragon-0-0', 'dragon-1-1', 'dragon-2-2', 'dragon-3-3', 'dragon-4-4', 'dragon-5-4', 'dragon-3']) {
  test(`${scene} draws its scene`, async $ => {
    const ui = await $.ui.mount({ ...MOUNT, props: { scene, plugin: 'faerie-forest', glass: false } })

    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  })
}
