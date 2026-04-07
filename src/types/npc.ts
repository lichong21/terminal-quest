export interface NPCConfig {
  id: string
  name: string
  role: string
  emoji: string
  color: string
}

export const NPC_CONFIGS: Record<string, NPCConfig> = {
  zhang: {
    id: 'zhang',
    name: '张哥',
    role: 'Team Leader',
    emoji: '👨‍💼',
    color: '#58a6ff',
  },
  xiaomei: {
    id: 'xiaomei',
    name: '小美',
    role: '前端开发',
    emoji: '👩‍💻',
    color: '#bc8cff',
  },
  chen: {
    id: 'chen',
    name: '老陈',
    role: 'DBA',
    emoji: '🧑‍🔧',
    color: '#d29922',
  },
  system: {
    id: 'system',
    name: '系统',
    role: '监控告警',
    emoji: '🖥️',
    color: '#ff7b72',
  },
}
