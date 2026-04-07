import type { LevelConfig } from '@/types/level'
import { level1_1, level1_2, level1_3, level1_4 } from './chapter1'
import { level2_1, level2_2, level2_3, level2_4 } from './chapter2'
import { level3_1, level3_2, level3_3, level3_4 } from './chapter3'
import { level4_1, level4_2, level4_3, level4_4 } from './chapter4'
import { level5_1, level5_2, level5_3, level5_4 } from './chapter5'
import { level6_1, level6_2, level6_3, level6_4 } from './chapter6'
import { level7_1, level7_2, level7_3, level7_4 } from './chapter7'

const ALL_LEVELS: Record<string, LevelConfig> = {
  // 第一章：新人报到
  '1-1': level1_1,
  '1-2': level1_2,
  '1-3': level1_3,
  '1-4': level1_4,
  // 第二章：第一次告警
  '2-1': level2_1,
  '2-2': level2_2,
  '2-3': level2_3,
  '2-4': level2_4,
  // 第三章：权限风暴
  '3-1': level3_1,
  '3-2': level3_2,
  '3-3': level3_3,
  '3-4': level3_4,
  // 第四章：网络危机
  '4-1': level4_1,
  '4-2': level4_2,
  '4-3': level4_3,
  '4-4': level4_4,
  // 第五章：数据救援
  '5-1': level5_1,
  '5-2': level5_2,
  '5-3': level5_3,
  '5-4': level5_4,
  // 第六章：管道大师
  '6-1': level6_1,
  '6-2': level6_2,
  '6-3': level6_3,
  '6-4': level6_4,
  // 第七章：性能猎手
  '7-1': level7_1,
  '7-2': level7_2,
  '7-3': level7_3,
  '7-4': level7_4,
}

export function getLevelConfig(id: string): LevelConfig | undefined {
  return ALL_LEVELS[id]
}

export function getAllLevelIds(): string[] {
  return Object.keys(ALL_LEVELS)
}

export function getChapterLevels(chapterId: number): LevelConfig[] {
  return Object.values(ALL_LEVELS).filter(l => l.chapterId === chapterId)
}
