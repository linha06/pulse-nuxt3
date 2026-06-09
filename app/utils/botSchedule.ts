export const BOT_SCHEDULE_DAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const

export type BotScheduleDay = (typeof BOT_SCHEDULE_DAYS)[number]

export interface BotScheduleEntry {
  day: BotScheduleDay
  isActive?: boolean
  startTime?: string
  endTime?: string
}

export interface BotScheduleConfig {
  enabled?: boolean
  timezone?: string
  outsideScheduleMessage?: string
  schedule?: BotScheduleEntry[]
}

const DEFAULT_TIMEZONE = 'Asia/Jakarta'
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

export function createDefaultBotScheduleConfig(): BotScheduleConfig {
  return {
    enabled: false,
    timezone: DEFAULT_TIMEZONE,
    outsideScheduleMessage: '',
    schedule: BOT_SCHEDULE_DAYS.map(day => ({
      day,
      isActive: true,
      startTime: '00:00',
      endTime: '23:59',
    })),
  }
}

export function normalizeBotScheduleConfig(config?: BotScheduleConfig | null): BotScheduleConfig {
  const defaults = createDefaultBotScheduleConfig()
  const entries = new Map<string, BotScheduleEntry>()

  if (Array.isArray(config?.schedule)) {
    config.schedule.forEach(entry => {
      if (entry?.day)
        entries.set(String(entry.day).toLowerCase(), entry)
    })
  }

  return {
    enabled: config?.enabled === true,
    timezone: config?.timezone?.trim() || DEFAULT_TIMEZONE,
    outsideScheduleMessage: config?.outsideScheduleMessage?.trim() || '',
    schedule: BOT_SCHEDULE_DAYS.map(day => {
      const current = entries.get(day)
      const fallback = defaults.schedule?.find(item => item.day === day)

      return {
        day,
        isActive: current?.isActive ?? fallback?.isActive ?? true,
        startTime: current?.startTime && TIME_PATTERN.test(current.startTime) ? current.startTime : fallback?.startTime,
        endTime: current?.endTime && TIME_PATTERN.test(current.endTime) ? current.endTime : fallback?.endTime,
      }
    }),
  }
}
