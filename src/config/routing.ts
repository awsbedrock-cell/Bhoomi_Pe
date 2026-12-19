/**
 * config/routing.ts — broker lead routing parameters (Lead Routing PD-003, PD-005, PD-006).
 * Admin-set in the real system; one place here so every screen and rule reads the same values.
 */
export const routing = {
  /** A broker has this many working hours to respond (PD-005). */
  responseHours: 2,
  /** Working hours: 8 AM to 9 PM every day, no holidays (PD-005). */
  dayStartHour: 8,
  dayEndHour: 21,
  /** Weights for choosing between brokers covering the same area (PD-003). */
  weights: { response: 0.4, closure: 0.4, rating: 0.2 },
  /** A broker with no history starts neutral on each measure (PD-006). */
  neutral: { responseHours: 4, closurePercent: 20, rating: 3 },
} as const

/** When a lead routed at `from` must be answered, counting only working hours (PD-005). */
export function respondBy(from: Date, hours: number = routing.responseHours): Date {
  const d = new Date(from)
  let left = hours * 60
  const startOfDay = () => d.setHours(routing.dayStartHour, 0, 0, 0)
  if (d.getHours() >= routing.dayEndHour) {
    d.setDate(d.getDate() + 1)
    startOfDay()
  } else if (d.getHours() < routing.dayStartHour) startOfDay()
  while (left > 0) {
    const end = new Date(d)
    end.setHours(routing.dayEndHour, 0, 0, 0)
    const avail = (end.getTime() - d.getTime()) / 60000
    if (left <= avail) return new Date(d.getTime() + left * 60000)
    left -= avail
    d.setDate(d.getDate() + 1)
    startOfDay()
  }
  return d
}
