import { z } from 'zod'

export const FPS = 30
export const WIDTH = 1080
export const HEIGHT = 1920
export const poseNames = {
  peek: '고개 내밀기',
  point: '연필로 짚기',
  nod: '끄덕이기',
} as const
export const layoutNames = {
  notice: '알림',
  code: '코드',
  steps: '순서',
} as const

const sceneSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().max(80),
    body: z.string().max(320),
    layout: z.enum(['notice', 'code', 'steps']),
    code: z.string().max(2400),
    highlightLine: z.number().int().positive().nullable(),
    durationInFrames: z
      .number()
      .int()
      .min(FPS)
      .max(FPS * 60),
    posterFrame: z.number().int().nonnegative(),
    character: z.object({
      visible: z.boolean(),
      pose: z.enum(['peek', 'point', 'nod']),
      speech: z.string().max(160),
    }),
  })
  .refine(
    (s) => s.posterFrame < s.durationInFrames,
    '대표 프레임이 장면 범위를 벗어났습니다.',
  )
  .refine(
    (s) =>
      s.highlightLine === null || s.highlightLine <= s.code.split('\n').length,
    '강조할 코드 줄을 찾을 수 없습니다.',
  )

export const projectSchema = z
  .object({
    version: z.literal(1),
    template: z.literal('study-note'),
    aspectRatio: z.literal('9:16'),
    title: z.string().max(100),
    goal: z.string().max(240),
    scenes: z.array(sceneSchema).min(1).max(80),
  })
  .refine(
    (p) => new Set(p.scenes.map((s) => s.id)).size === p.scenes.length,
    '장면 ID가 중복되었습니다.',
  )

export type Project = z.infer<typeof projectSchema>
export type Scene = Project['scenes'][number]

export function sceneStart(scenes: Scene[], index: number) {
  return scenes
    .slice(0, index)
    .reduce((frames, scene) => frames + scene.durationInFrames, 0)
}
