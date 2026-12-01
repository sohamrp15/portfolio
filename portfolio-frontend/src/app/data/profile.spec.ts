import { CAREER_START, yearsSince } from './profile';

describe('yearsSince', () => {
  it('counts whole years from the September 2022 career start', () => {
    expect(yearsSince(CAREER_START, new Date(2026, 11, 1))).toBe(4); // Dec 2026
    expect(yearsSince(CAREER_START, new Date(2027, 7, 31))).toBe(4); // day before anniversary
    expect(yearsSince(CAREER_START, new Date(2027, 8, 1))).toBe(5); // anniversary
  });

  it('never goes negative', () => {
    expect(yearsSince(CAREER_START, new Date(2020, 0, 1))).toBe(0);
  });
});
