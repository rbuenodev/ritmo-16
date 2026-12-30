import type {DayRecord} from './plan';
import {dayNumber,type LocalDate} from './calendar';

export type DailyEntry={date:string;record:DayRecord};
export type WeeklyWeight={week:number;average:number|null;count:number};
export const referenceWeights=[81,79.5,78,76.5,75] as const;
export function parsePositiveDecimal(value:string):number|null{
 const normalized=value.trim().replace(',','.');
 if(!/^\d+(?:\.\d+)?$/.test(normalized))return null;
 const number=Number(normalized);return Number.isFinite(number)&&number>0?number:null;
}
export function weeklyWeights(days:DailyEntry[],startDate:LocalDate):WeeklyWeight[]{
 const grouped=new Map<number,number[]>();
 for(const item of days){if(item.record.weight===null||item.record.weight<=0)continue;const week=Math.floor((dayNumber(item.date as LocalDate,startDate)-1)/7)+1;if(week<1)continue;grouped.set(week,[...(grouped.get(week)??[]),item.record.weight])}
 return Array.from({length:16},(_,i)=>{const values=grouped.get(i+1)??[];return {week:i+1,average:values.length?values.reduce((a,b)=>a+b,0)/values.length:null,count:values.length}});
}
