import type { IconType } from 'react-icons';
import { FaChampagneGlasses, FaDrum, FaFire, FaPaintbrush, FaSnowflake, FaWind } from 'react-icons/fa6';

export type FestivalId = 'christmas' | 'newyear' | 'uttarayan' | 'holi' | 'navratri' | 'diwali';

export interface Festival {
    id: FestivalId;
    greeting: (today: Date) => string;
    icon: IconType;
}

export const festivals: Festival[] = [
    { id: 'christmas', icon: FaSnowflake, greeting: () => 'Merry Christmas and happy holidays' },
    { id: 'newyear', icon: FaChampagneGlasses, greeting: (today) => `Happy New Year ${today.getFullYear() + (today.getMonth() > 5 ? 1 : 0)}` },
    { id: 'uttarayan', icon: FaWind, greeting: () => 'Happy Uttarayan. Kai po che!' },
    { id: 'holi', icon: FaPaintbrush, greeting: () => 'Happy Holi' },
    { id: 'navratri', icon: FaDrum, greeting: () => 'Happy Navratri' },
    { id: 'diwali', icon: FaFire, greeting: () => 'Happy Diwali and Saal Mubarak' },
];

/** First and last day, as month-day. */
type Days = [first: string, last: string];

/** The same every year. */
const fixed: [FestivalId, Days][] = [
    ['newyear', ['01-01', '01-01']],
    ['uttarayan', ['01-14', '01-15']],
    ['christmas', ['12-24', '12-25']],
    ['newyear', ['12-31', '12-31']],
];

/**
 * These follow the moon, so every year has its own days in India: Holika Dahan and Holi, the nine nights
 * and Dussehra, and Dhanteras to Bhai Dooj. Add a line for each year after 2035.
 */
const byYear: Record<number, Partial<Record<FestivalId, Days>>> = {
    // Calendars differ by a day on Holi and on the first night of Navratri in 2027, so both are covered.
    2027: { holi: ['03-22', '03-23'], navratri: ['09-30', '10-09'], diwali: ['10-27', '10-31'] },
    2028: { holi: ['03-10', '03-11'], navratri: ['09-19', '09-27'], diwali: ['10-15', '10-19'] },
    2029: { holi: ['02-28', '03-01'], navratri: ['10-08', '10-16'], diwali: ['11-03', '11-07'] },
    2030: { holi: ['03-19', '03-20'], navratri: ['09-28', '10-06'], diwali: ['10-24', '10-28'] },
    2031: { holi: ['03-08', '03-09'], navratri: ['10-17', '10-25'], diwali: ['11-12', '11-16'] },
    2032: { holi: ['03-26', '03-27'], navratri: ['10-05', '10-14'], diwali: ['10-31', '11-04'] },
    2033: { holi: ['03-15', '03-16'], navratri: ['09-24', '10-03'], diwali: ['10-20', '10-24'] },
    2034: { holi: ['03-04', '03-05'], navratri: ['10-13', '10-22'], diwali: ['11-08', '11-12'] },
    2035: { holi: ['03-23', '03-24'], navratri: ['10-02', '10-11'], diwali: ['10-28', '11-01'] },
};

/** The festival celebrated on a date, if there is one. */
export function festivalOn(today: Date): Festival | null {
    const day = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const thisYear = Object.entries(byYear[today.getFullYear()] ?? {}) as [FestivalId, Days][];
    const found = [...fixed, ...thisYear].find(([, [first, last]]) => day >= first && day <= last);
    return festivals.find(({ id }) => id === found?.[0]) ?? null;
}
