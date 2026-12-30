import type {DayRecord} from './plan';

export type Exercise = {id:string; name:string; sets:number; reps:string; restSeconds:number; group:string; variants?:string[]};
export type WorkoutDay = {name:string; focus:string; exercises:Exercise[]};
const ex=(id:string,name:string,sets:number,reps:string,group:string,variants?:string[]):Exercise=>({id,name,sets,reps,group,restSeconds:group==='compound'?150:90,...(variants?{variants}:{})});
export const workouts:Record<number,WorkoutDay>={
 1:{name:'Upper A',focus:'Superiores completos',exercises:[ex('workout-mon-bench','Supino reto',3,'6–8','compound'),ex('workout-mon-row','Remada máquina apoiada',3,'8–10','compound'),ex('workout-mon-incline','Supino inclinado halteres',3,'8–10','compound'),ex('workout-mon-pulldown','Puxada alta',3,'10–12','compound'),ex('workout-mon-lateral','Elevação lateral',3,'12–15','isolation'),ex('workout-mon-curl','Rosca direta',2,'10–12','isolation'),ex('workout-mon-triceps','Tríceps corda',2,'10–12','isolation')]},
 2:{name:'Lower A',focus:'Pernas e abdômen',exercises:[ex('workout-tue-squat','Agachamento livre',3,'6–8','compound'),ex('workout-tue-rdl','Terra romeno',3,'8–10','compound'),ex('workout-tue-press','Leg press',3,'10–12','compound'),ex('workout-tue-curl','Mesa flexora',3,'10–12','isolation'),ex('workout-tue-calf','Panturrilha em pé',4,'12–15','isolation'),ex('workout-tue-abs','Abdominal na polia',3,'12–15','isolation')]},
 3:{name:'Push',focus:'Peitoral, ombros e tríceps',exercises:[ex('workout-wed-incline','Supino inclinado',3,'6–8','compound'),ex('workout-wed-machine','Supino máquina',3,'10–12','compound'),ex('workout-wed-press','Desenvolvimento halteres',3,'8–10','compound'),ex('workout-wed-lateral','Elevação lateral na polia',4,'12–15','isolation'),ex('workout-wed-triceps','Tríceps francês',3,'10–12','isolation')]},
 4:{name:'Pull',focus:'Costas, deltoide posterior e bíceps',exercises:[ex('workout-thu-pull','Barra fixa ou puxada alta',3,'8–10','compound',['Barra fixa','Puxada alta']),ex('workout-thu-row','Remada baixa',3,'8–10','compound'),ex('workout-thu-onearm','Remada unilateral',3,'10–12','compound'),ex('workout-thu-rear','Crucifixo inverso',3,'12–15','isolation'),ex('workout-thu-curl','Rosca inclinada',3,'10–12','isolation'),ex('workout-thu-hammer','Rosca martelo',2,'10–12','isolation')]},
 5:{name:'Legs B',focus:'Pernas e abdômen',exercises:[ex('workout-fri-hack','Hack squat ou Smith',3,'8–10','compound',['Hack squat','Smith']),ex('workout-fri-hip','Elevação pélvica',3,'8–12','compound'),ex('workout-fri-extension','Cadeira extensora',3,'12–15','isolation'),ex('workout-fri-curl','Cadeira flexora',3,'10–12','isolation'),ex('workout-fri-calf','Panturrilha sentado',4,'12–15','isolation'),ex('workout-fri-abs','Elevação de pernas',3,'12–15','isolation')]}
};
export const workoutIndex=(date:string)=>{const day=new Date(`${date}T12:00:00`).getDay();return day>=1&&day<=5?day:0};
export const sessionKey=(date:string,exerciseId:string,variant:string)=>`${date}|${exerciseId}|${variant}`;
export type SetLog={weight:number|null;reps:number|null;rir:number|null;completed:boolean};
export type ExerciseLog={id:string;variant:string;sets:SetLog[]};
export const getExerciseLog=(record:DayRecord|null,date:string,id:string,variant:string,sets:number):ExerciseLog=>{
 const list=(record?.exercises??[]) as unknown as ExerciseLog[];const found=list.find(x=>x.id===sessionKey(date,id,variant));
 return found??{id:sessionKey(date,id,variant),variant,sets:Array.from({length:sets},()=>({weight:null,reps:null,rir:null,completed:false}))};
};
export const activeExerciseLog=(record:DayRecord|null,date:string,exercise:Exercise):ExerciseLog=>{
 const logs=(record?.exercises??[]) as unknown as ExerciseLog[];
 const variants=exercise.variants??[exercise.name];
 const selected=record?.activeVariants?.[exercise.id];
 if(selected&&variants.includes(selected))return getExerciseLog(record,date,exercise.id,selected,exercise.sets);
 // Legacy records have no explicit selection: prefer the sole completed variant,
 // then the first configured variant with data, then the first configured option.
 const existing=variants.map(variant=>getExerciseLog(record,date,exercise.id,variant,exercise.sets));
 const completed=existing.filter(log=>log.sets.some(set=>set.completed));
 const fallback=completed[0]??existing.find(log=>logs.some(item=>item.id===log.id))??existing[0];
 return fallback;
};
export const completeCount=(record:DayRecord|null,day:WorkoutDay,date:string)=>day.exercises.reduce((sum,e)=>sum+Number(activeExerciseLog(record,date,e).sets.every(s=>s.completed)),0);
export const firstPendingExercise=(record:DayRecord|null,day:WorkoutDay,date:string)=>day.exercises.find(e=>!activeExerciseLog(record,date,e).sets.every(s=>s.completed))??null;
export const templateCount=(day:WorkoutDay)=>day.exercises.length;
export const seriesCount=(day:WorkoutDay)=>day.exercises.reduce((n,e)=>n+e.sets,0);
