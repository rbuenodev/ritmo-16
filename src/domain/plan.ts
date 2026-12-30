import planData from './plan.json';

export type Phase = { id:string; weeks:[number,number]; focus:string; rir:string; calories:string; cardio:string; steps:string };
export type Plan = { schemaVersion:number; planId:string; revision:number; phases:Phase[]; workouts:unknown[]; meals:unknown[]; weeklyMenu:unknown[]; shopping:unknown[]; prep:unknown[]; supplements:unknown[]; habits:unknown[]; weightReferences:unknown[] };
export const plan = planData as unknown as Plan;
export type DayRecord = { planRevision:number; exercises:unknown[]; activeVariants?:Record<string,string>; cardio:unknown|null; mealOptions:unknown[]; habits:unknown[]; weight:number|null; waist:number|null; photoConfirmed:boolean };
export type WeekRecord = { planRevision:number; shopping:unknown[]; notes?:string };
export interface PlanRepository { getPlan():Promise<Plan>; getDay(date:string):Promise<DayRecord|null>; saveDay(date:string,patch:Partial<DayRecord>):Promise<void>; getWeek(monday:string):Promise<WeekRecord|null>; saveWeek(monday:string,patch:Partial<WeekRecord>):Promise<void>; listDays(from:string,to:string):Promise<Array<{date:string;record:DayRecord}>>; listWeeks():Promise<Array<{monday:string;record:WeekRecord}>>; restore(days:Array<{date:string;record:DayRecord}>,weeks:Array<{monday:string;record:WeekRecord}>,settings?:LocalSettings):Promise<void> }
const PREFIX=`treinos:v${plan.schemaVersion}:${plan.planId}:`;
const key=(kind:string,date:string)=>`${PREFIX}${kind}:${date}`;
const snapshotKey=`${PREFIX}snapshot`;
type Snapshot={days:Record<string,DayRecord>;weeks:Record<string,WeekRecord>;settings?:LocalSettings};
const read=<T,>(storage:Storage,k:string):T|null=>{const text=storage.getItem(k);return text===null?null:JSON.parse(text) as T};
const readSnapshot=(storage:Storage):Snapshot=>read<Snapshot>(storage,snapshotKey)??{days:{},weeks:{}};
const readRecord=<T extends {planRevision:number}>(storage:Storage,kind:'day'|'week',date:string):T|null=>{
 const snapshot=readSnapshot(storage);const value=(kind==='day'?snapshot.days:snapshot.weeks)[date] as unknown as T|undefined;
 return value??read<T>(storage,key(kind,date));
};
const commit=(storage:Storage,snapshot:Snapshot)=>storage.setItem(snapshotKey,JSON.stringify(snapshot));
const merge=<T extends {planRevision:number}>(storage:Storage,kind:'day'|'week',date:string,patch:Partial<T>):T=>{
 const snapshot=readSnapshot(storage);const prior=readRecord<T>(storage,kind,date);const next={...prior,...patch,planRevision:plan.revision} as T;
 if(kind==='day')snapshot.days[date]=next as unknown as DayRecord;else snapshot.weeks[date]=next as unknown as WeekRecord;
 commit(storage,snapshot);return next;
};
export function createLocalRepository(storage:Storage):PlanRepository{return {
 async getPlan(){return plan}, async getDay(date){return readRecord<DayRecord>(storage,'day',date)}, async saveDay(date,patch){merge<DayRecord>(storage,'day',date,patch)},
 async getWeek(monday){return readRecord<WeekRecord>(storage,'week',monday)}, async saveWeek(monday,patch){merge<WeekRecord>(storage,'week',monday,patch)},
 async listDays(from,to){const dates=new Set<string>();for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith(`${PREFIX}day:`))dates.add(k.slice(`${PREFIX}day:`.length))}for(const date of Object.keys(readSnapshot(storage).days))dates.add(date);const days:Array<{date:string;record:DayRecord}>=[];for(const date of dates){if(date>=from&&date<=to){const record=readRecord<DayRecord>(storage,'day',date);if(record)days.push({date,record})}}return days.sort((a,b)=>a.date.localeCompare(b.date))},
 async listWeeks(){const dates=new Set<string>();for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith(`${PREFIX}week:`))dates.add(k.slice(`${PREFIX}week:`.length))}for(const date of Object.keys(readSnapshot(storage).weeks))dates.add(date);const weeks:Array<{monday:string;record:WeekRecord}>=[];for(const monday of dates){const record=readRecord<WeekRecord>(storage,'week',monday);if(record)weeks.push({monday,record})}return weeks.sort((a,b)=>a.monday.localeCompare(b.monday))},
 async restore(days,weeks,settings){const snapshot=readSnapshot(storage);for(const item of days)snapshot.days[item.date]=item.record;for(const item of weeks)snapshot.weeks[item.monday]=item.record;if(settings)snapshot.settings=settings;commit(storage,snapshot)}
}}
export const localRepository:PlanRepository=createLocalRepository(typeof localStorage==='undefined'?({length:0,key:()=>null,getItem:()=>null,setItem:()=>{},removeItem:()=>{},clear:()=>{}} as Storage):localStorage);
export const weekMonday=(date:string):string=>{const [y,m,d]=date.split('-').map(Number);const local=new Date(y,m-1,d,12);local.setDate(local.getDate()-(local.getDay()+6)%7);return `${local.getFullYear()}-${String(local.getMonth()+1).padStart(2,'0')}-${String(local.getDate()).padStart(2,'0')}`};
export type LocalSettings={startDate:string|null;profile:{name:string;age:number;heightCm:number;weightKg:number};goals:{calories:number;proteinG:number;carbsG:number;fatG:number}};
export const defaultSettings:LocalSettings={startDate:null,profile:import.meta.env?.VITE_LOCAL_PROFILE ? JSON.parse(import.meta.env.VITE_LOCAL_PROFILE) : {name:'Exemplo',age:30,heightCm:170,weightKg:70},goals:{calories:2200,proteinG:165,carbsG:238,fatG:65}};
export function getLocalSettings(storage:Storage=localStorage):LocalSettings{return readSnapshot(storage).settings??{...defaultSettings,...read<Partial<LocalSettings>>(storage,'treinos:settings')}}
export function saveLocalSettings(settings:LocalSettings,storage:Storage=localStorage):void{const snapshot=readSnapshot(storage);snapshot.settings=settings;commit(storage,snapshot)}
