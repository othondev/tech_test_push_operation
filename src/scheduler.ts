import type {
  ClockEntry,
  EmployeeLabour,
  LabourEntry,
  LabourByTimePeriod,
} from "../types";

export type EmployeeClock = ClockEntry;

type LabourByDate = Map<string, LabourEntry>;
type EmployeeMap = Map<number, LabourByDate>;

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const MINUTES_IN_DAY = 24 * 60;

function parseDateTime(value: string): Date {
  return new Date(value.replace(" ", "T"));
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function toMinutesSinceDayStart(dateTime: Date, dayStart: Date): number {
  return (dateTime.getTime() - dayStart.getTime()) / MS_PER_MINUTE;
}

function ensureLabourEntry(
  byDate: LabourByDate,
  date: string
): LabourEntry {
  let entry = byDate.get(date);
  if (!entry) {
    const empty: LabourByTimePeriod = {
      period1: 0,
      period2: 0,
      period3: 0,
      period4: 0,
    };
    entry = { date, total: 0, labour_by_time_period: empty };
    byDate.set(date, entry);
  }
  return entry;
}

function addMinutesToPeriod(
  entry: LabourEntry,
  periodKey: keyof LabourByTimePeriod,
  minutes: number
): void {
  const hours = minutes / MINUTES_PER_HOUR;
  entry.total += hours;
  entry.labour_by_time_period[periodKey] += hours;
}

function allocateWithinDay(
  maps: EmployeeMap,
  employeeId: number,
  dayStart: Date,
  segmentStart: Date,
  segmentEnd: Date
): void {
  const employee = (() => {
    let map = maps.get(employeeId);
    if (!map) {
      map = new Map();
      maps.set(employeeId, map);
    }
    return map;
  })();

  const dateKey = dayStart.toISOString().slice(0, 10);
  const entry = ensureLabourEntry(employee, dateKey);

  const segStartMin = Math.max(
    0,
    toMinutesSinceDayStart(segmentStart, dayStart)
  );
  const segEndMin = Math.min(
    MINUTES_IN_DAY,
    toMinutesSinceDayStart(segmentEnd, dayStart)
  );

  if (segEndMin <= segStartMin) {
    return;
  }

  const intervals: Array<{
    key: keyof LabourByTimePeriod;
    start: number;
    end: number;
  }> = [
    { key: "period4", start: 0, end: 300 },
    { key: "period1", start: 300, end: 720 },
    { key: "period2", start: 720, end: 1080 },
    { key: "period3", start: 1080, end: 1380 },
    { key: "period4", start: 1380, end: 1440 },
  ];

  for (const interval of intervals) {
    const start = Math.max(segStartMin, interval.start);
    const end = Math.min(segEndMin, interval.end);
    const minutes = end - start;
    if (minutes > 0) {
      addMinutesToPeriod(entry, interval.key, minutes);
    }
  }
}

export default function scheduler(
  employeeClocks: EmployeeClock[]
): EmployeeLabour[] {
  const maps: EmployeeMap = new Map();

  for (const clock of employeeClocks) {
    const start = parseDateTime(clock.clock_in_datetime);
    const end = parseDateTime(clock.clock_out_datetime);

    if (!(start instanceof Date) || isNaN(start.getTime())) continue;
    if (!(end instanceof Date) || isNaN(end.getTime())) continue;
    if (end <= start) continue;

    const firstDayStart = startOfDay(start);

    for (let offset = 0; ; offset++) {
      const currentDayStart =
        offset === 0 ? firstDayStart : addDays(firstDayStart, offset);
      const currentDayEnd = addDays(currentDayStart, 1);

      const segmentStart = start > currentDayStart ? start : currentDayStart;
      const segmentEnd = end < currentDayEnd ? end : currentDayEnd;

      if (segmentEnd > segmentStart) {
        allocateWithinDay(
          maps,
          clock.employee_id,
          currentDayStart,
          segmentStart,
          segmentEnd
        );
      }

      if (currentDayEnd >= end) {
        break;
      }
    }
  }

  const result: EmployeeLabour[] = [];
  for (const [employeeId, byDate] of maps.entries()) {
    const labour = Array.from(byDate.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    result.push({
      employee_id: employeeId,
      first_name: "",
      last_name: null,
      labour,
    });
  }

  return result;
}
