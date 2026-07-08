import { describe, expect, test } from 'vitest'
import {
  averageUptime,
  clampPercent,
  downtimeMinutes,
  errorBudget,
  healthForUptime,
  incidentDays,
} from './uptime'

describe('clampPercent', () => {
  test('keeps values inside the 0..100 range', () => {
    expect(clampPercent(50)).toBe(50)
    expect(clampPercent(140)).toBe(100)
    expect(clampPercent(-10)).toBe(0)
  })

  test('treats NaN as zero', () => {
    expect(clampPercent(Number.NaN)).toBe(0)
  })
})

describe('healthForUptime', () => {
  test('classifies a clean day as ok', () => {
    expect(healthForUptime(100)).toBe('ok')
    expect(healthForUptime(99.95)).toBe('ok')
  })

  test('classifies a partial day as warn', () => {
    expect(healthForUptime(99.5)).toBe('warn')
    expect(healthForUptime(98)).toBe('warn')
  })

  test('classifies a bad day as err', () => {
    expect(healthForUptime(97.9)).toBe('err')
    expect(healthForUptime(80)).toBe('err')
  })
})

describe('averageUptime', () => {
  test('averages a window of days', () => {
    expect(averageUptime([100, 100, 98])).toBeCloseTo(99.333, 2)
  })

  test('reads an empty window as a perfect record', () => {
    expect(averageUptime([])).toBe(100)
  })

  test('clamps out-of-range samples before averaging', () => {
    expect(averageUptime([120, 80])).toBe(90)
  })
})

describe('downtimeMinutes', () => {
  test('a clean window has no downtime', () => {
    expect(downtimeMinutes([100, 100, 100])).toBe(0)
  })

  test('half a day down is 720 minutes', () => {
    expect(downtimeMinutes([50])).toBe(720)
  })

  test('sums downtime across days', () => {
    expect(downtimeMinutes([100, 90])).toBeCloseTo(144, 5)
  })
})

describe('errorBudget', () => {
  test('a 99.9% target over 30 days allows about 43 minutes', () => {
    const clean = Array.from({ length: 30 }, () => 100)
    const budget = errorBudget(clean, 99.9)
    expect(budget.allowedMinutes).toBeCloseTo(43.2, 1)
    expect(budget.consumedMinutes).toBe(0)
    expect(budget.remainingMinutes).toBeCloseTo(43.2, 1)
    expect(budget.burned).toBe(0)
  })

  test('caps burned at 1 when the budget is blown', () => {
    const history = [50, 50, 100]
    const budget = errorBudget(history, 99.9)
    expect(budget.burned).toBe(1)
    expect(budget.remainingMinutes).toBe(0)
  })
})

describe('incidentDays', () => {
  test('counts days below the healthy threshold', () => {
    expect(incidentDays([100, 99.95, 98, 90])).toBe(2)
  })
})
