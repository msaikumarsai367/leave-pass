export interface CampusHoliday {
  name: string;
  isoDate: string; // YYYY-MM-DD
}

// India & Gujarat campus holiday calendar (2026–2028)
const BASE_HOLIDAYS: CampusHoliday[] = [
  { name: 'CHRISTMAS', isoDate: '2026-12-25' },
  { name: 'NEW YEAR', isoDate: '2027-01-01' },
  { name: 'UTTARAYAN', isoDate: '2027-01-14' },
  { name: 'REPUBLIC DAY', isoDate: '2027-01-26' },
  { name: 'MAHA SHIVRATRI', isoDate: '2027-03-06' },
  { name: 'HOLI / DHULETI', isoDate: '2027-03-22' },
  { name: 'GOOD FRIDAY', isoDate: '2027-03-26' },
  { name: 'RAM NAVAMI', isoDate: '2027-04-15' },
  { name: 'MAHAVIR JAYANTI', isoDate: '2027-04-19' },
  { name: 'INDEPENDENCE DAY', isoDate: '2027-08-15' },
  { name: 'RAKSHA BANDHAN', isoDate: '2027-08-17' },
  { name: 'JANMASHTAMI', isoDate: '2027-08-25' },
  { name: 'GANESH CHATURTHI', isoDate: '2027-09-04' },
  { name: 'GANDHI JAYANTI', isoDate: '2027-10-02' },
  { name: 'DUSSEHRA', isoDate: '2027-10-10' },
  { name: 'DIWALI', isoDate: '2027-10-29' },
  { name: 'GUJARATI NEW YEAR', isoDate: '2027-10-30' },
  { name: 'BHAI DOOJ', isoDate: '2027-10-31' },
  { name: 'CHRISTMAS', isoDate: '2027-12-25' },
  { name: 'NEW YEAR', isoDate: '2028-01-01' },
  { name: 'UTTARAYAN', isoDate: '2028-01-14' },
  { name: 'REPUBLIC DAY', isoDate: '2028-01-26' },
  { name: 'INDEPENDENCE DAY', isoDate: '2028-08-15' },
  { name: 'GANDHI JAYANTI', isoDate: '2028-10-02' },
  { name: 'CHRISTMAS', isoDate: '2028-12-25' },
];

const FIXED_ANNUAL_HOLIDAYS: { name: string; mmdd: string }[] = [
  { name: 'NEW YEAR', mmdd: '01-01' },
  { name: 'UTTARAYAN', mmdd: '01-14' },
  { name: 'REPUBLIC DAY', mmdd: '01-26' },
  { name: 'INDEPENDENCE DAY', mmdd: '08-15' },
  { name: 'GANDHI JAYANTI', mmdd: '10-02' },
  { name: 'CHRISTMAS', mmdd: '12-25' },
];

function toLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHolidayDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}-${m}-${y}`;
}

export function formatHolidayLabel(holiday: CampusHoliday): string {
  return `${holiday.name} ${formatHolidayDate(holiday.isoDate)}`;
}

export function getUpcomingHolidays(now: Date = new Date(), count = 6): CampusHoliday[] {
  const todayIso = toLocalIso(now);
  const currentYear = now.getFullYear();

  const list = [...BASE_HOLIDAYS];
  // Guarantee holidays always exist even beyond 2028
  for (const yr of [currentYear, currentYear + 1]) {
    for (const fixed of FIXED_ANNUAL_HOLIDAYS) {
      const isoDate = `${yr}-${fixed.mmdd}`;
      if (!list.some((h) => h.isoDate === isoDate)) {
        list.push({ name: fixed.name, isoDate });
      }
    }
  }

  return list
    .filter((h) => h.isoDate >= todayIso)
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate))
    .slice(0, count);
}

export function getNextHoliday(now: Date = new Date()): CampusHoliday {
  return getUpcomingHolidays(now, 1)[0];
}
