import assert from 'node:assert/strict';
import { dayNumber, localDate, phaseForWeek, phaseWeek, shiftDate } from './calendar';
const start = '2026-01-01' as const;
for (const [day, week, phase] of [[1,1,0],[14,2,0],[15,3,0],[28,4,0],[29,5,1],[84,12,1],[85,13,2],[112,16,2],[113,17,2]]) {
  const date = shiftDate(start, day-1); assert.equal(dayNumber(date,start),day); assert.equal(phaseWeek(date,start),week); assert.equal(phaseForWeek(week),phase);
}
assert.equal(localDate(new Date(2026, 0, 2)), '2026-01-02');
assert.equal(shiftDate('2026-12-31',1), '2027-01-01');
console.log('calendar acceptance cases passed');
