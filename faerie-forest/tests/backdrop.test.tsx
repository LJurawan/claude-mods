import { expect, test } from 'claude-code/testing'

import { stageFor } from '../hooks/scene'

test('usage maps to the six stages', () => {
  expect([0, 4, 5, 24, 25, 50, 75, 98.9, 99, 100, 104].map(stageFor)).toEqual([0, 0, 1, 1, 2, 3, 4, 4, 5, 5, 5])
  expect(stageFor(undefined)).toBe(0)
})

for (const stage of [0, 1, 2, 3, 4, 5]) {
  test(`stage ${stage} draws its scene`, async $ => {
    const ui = await $.ui.mount({
      plugin: 'faerie-forest',
      surface: 'desktop',
      component: 'Backdrop',
      props: { scene: `dragon-${stage}`, plugin: 'faerie-forest', glass: false },
    })

    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  })
}
