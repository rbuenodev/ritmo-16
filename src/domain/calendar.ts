export type LocalDate = `${number}-${string}-${string}`;
export const localDate = (date: Date): LocalDate => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const parseLocalDate = (value: LocalDate) => { const [y,m,d] = value.split('-').map(Number); return new Date(y,m-1,d); };
export const shiftDate = (value: LocalDate, days: number): LocalDate => { const date = parseLocalDate(value); date.setDate(date.getDate()+days); return localDate(date); };
export const dayNumber = (value: LocalDate, start: LocalDate) => Math.round((Date.UTC(parseLocalDate(value).getFullYear(),parseLocalDate(value).getMonth(),parseLocalDate(value).getDate())-Date.UTC(parseLocalDate(start).getFullYear(),parseLocalDate(start).getMonth(),parseLocalDate(start).getDate()))/86400000)+1;
export const phaseForWeek = (week: number) => week <= 4 ? 0 : week <= 12 ? 1 : 2;
export const phaseWeek = (value: LocalDate, start: LocalDate) => Math.floor((dayNumber(value,start)-1)/7)+1;
