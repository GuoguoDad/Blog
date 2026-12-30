import type { CoverGradient } from './types'

/** 没有封面、也没有正文配图时使用的渐变封面（gradientIndex 由服务端按 slug 计算） */
export const COVER_GRADIENTS: readonly CoverGradient[] = [
  { from: '#1d4ed8', via: '#3b82f6', to: '#93c5fd', ink: '#ffffff' },
  { from: '#0f172a', via: '#334155', to: '#64748b', ink: '#ffffff' },
  { from: '#0e7490', via: '#06b6d4', to: '#a5f3fc', ink: '#ffffff' },
  { from: '#4338ca', via: '#6366f1', to: '#c7d2fe', ink: '#ffffff' },
  { from: '#be123c', via: '#f43f5e', to: '#fecdd3', ink: '#ffffff' },
  { from: '#b45309', via: '#f59e0b', to: '#fde68a', ink: '#ffffff' },
]
