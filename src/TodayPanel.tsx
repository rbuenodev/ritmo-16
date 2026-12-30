import {useEffect,useMemo,useState} from 'react';
import {type LocalDate} from './domain/calendar';
import {localRepository,type DayRecord,type LocalSettings,type Phase} from './domain/plan';
import {workouts,workoutIndex,completeCount} from './domain/workout';
import {calculateMenu,menu,selectionsFromRecord} from './domain/menu';

const habitDefs=[
 {id:'calories',label:'Energia dentro da referência do dia'},
 {id:'protein',label:'Atingir cerca de 165 g de proteína'},
 {id:'water',label:'Beber 2,5–3 L de água'},
 {id:'creatine',label:'Tomar creatina'},
 {id:'plants',label:'Consumir frutas e legumes'},
 {id:'steps',label:'Atingir a faixa de passos da fase'},
 {id:'sleep',label:'Dormir de 7 a 9 horas'}
];
const empty:DayRecord={planRevision:1,exercises:[],cardio:null,mealOptions:[],habits:[],weight:null,waist:null,photoConfirmed:false};
type Props={date:LocalDate;setTab:(tab:'Hoje'|'Treino'|'Alimentação'|'Evolução')=>void;setMealTab:(tab:string)=>void;week:number;phase:Phase;settings:LocalSettings};
const isCompleted=(value:unknown)=>value===true||!!(value&&typeof value==='object'&&'completed'in value&&(value as {completed?:boolean}).completed);
export function TodayPanel({date,setTab,setMealTab,week,phase,settings}:Props){
 const [loaded,setLoaded]=useState<{date:LocalDate;record:DayRecord|null}|null>(null);
 const [now,setNow]=useState(()=>new Date());
 const [message,setMessage]=useState('');
 useEffect(()=>{let active=true;void localRepository.getDay(date).then(record=>{if(active)setLoaded({date,record})});return()=>{active=false}},[date]);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),60_000);return()=>window.clearInterval(timer)},[]);
 const ready=loaded?.date===date,record=ready?loaded.record:null;
 const weekday=new Date(`${date}T12:00:00`).getDay(),trainingIndex=workoutIndex(date),training=workouts[trainingIndex];
 const finished=training?completeCount(record,training,date)===training.exercises.length:false;
 const started=!!record?.exercises?.some(item=>item&&typeof item==='object'&&'sets'in item&&(item as {sets?:unknown[]}).sets?.some(set=>set&&typeof set==='object'&&('completed'in set||'weight'in set||'reps'in set)));
 const localToday=date===`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
 const minutes=now.getHours()*60+now.getMinutes();
 const trainingPriority=localToday&&!!training&&((minutes>=420&&minutes<480)||(started&&!finished));
 const selections=useMemo(()=>selectionsFromRecord(record,(weekday+6)%7),[record,weekday]);
 const totals=useMemo(()=>calculateMenu(selections),[selections]);
 const calorieReference=week<=2?'2.200 kcal':phase.calories;
 const exerciseProgress=training?completeCount(record,training,date):0;
 const habits=new Set((record?.habits??[]).flatMap((item:unknown)=>typeof item==='string'?[item]:item&&typeof item==='object'&&'id'in item&&isCompleted(item)?[(item as {id:string}).id]:[]));
 const saveHabits=async(next:Set<string>)=>{if(!ready)return;const updated={...(record??empty),habits:[...next]};await localRepository.saveDay(date,{habits:updated.habits});setLoaded({date,record:updated});setMessage('Metas do dia salvas.')};
 const toggleHabit=(id:string)=>{const next=new Set(habits);if(next.has(id))next.delete(id);else next.add(id);void saveHabits(next)};
 const reset=()=>{if(!window.confirm('Reiniciar o dia? Isso limpa somente as sete metas manuais desta data. Treino, cardio, cardápio, medidas e outras datas serão preservados.'))return;void saveHabits(new Set())};
 const openMenu=()=>{setTab('Alimentação');setMealTab('Cardápio')};
 const openPrep=()=>{setTab('Alimentação');setMealTab('Preparo')};
 const nextMeal=menu.find(item=>{const [h,m]=item.time.replace('h',':').split(':').map(Number);return h*60+m>=minutes});
 const showMeal=localToday&&!trainingPriority&&minutes<21*60+30;
 return <>
  <section className="card today-priority">
   {trainingPriority&&training?<><div className="card-heading"><div><p className="eyebrow">PRÓXIMA AÇÃO · TREINO</p><h2>{training.name} · {training.focus}</h2></div><span className="pill">{exerciseProgress}/{training.exercises.length} exercícios</span></div><p className="muted">07h00–08h00 · {exerciseProgress?'Sessão iniciada, ainda incompleta':'Horário da sessão'}</p><button className="primary" onClick={()=>setTab('Treino')}>Continuar treino</button></>:showMeal&&nextMeal?<><div className="card-heading"><div><p className="eyebrow">PRÓXIMA AÇÃO · {nextMeal.time}</p><h2>{nextMeal.label}</h2></div><span className="pill">{nextMeal.choices.find(choice=>choice.id===selections.find(item=>item.mealId===nextMeal.mealId)?.choiceId)?.name}</span></div><button className="primary" onClick={openMenu}>Ver ou trocar refeição</button></>:<><div className="card-heading"><div><p className="eyebrow">{localToday?'RESUMO DE HOJE':'AGENDA DO DIA'}</p><h2>{training?`${training.name} · ${training.focus}`:'Descanso'}</h2></div><span className="pill">{training?`${exerciseProgress}/${training.exercises.length} exercícios`:'Fim de semana'}</span></div><p className="muted">{localToday?'Todos os horários do dia já passaram.':'Agenda completa da data selecionada.'}</p><button className="primary" onClick={training?()=>setTab('Treino'):openMenu}>{training?'Abrir treino':'Ver cardápio'}</button></>}
  </section>
  {training&&<section className="card today-agenda"><h2>Agenda</h2><button className="agenda-row" onClick={()=>setTab('Treino')}><span><b>07h00–08h00 · {training.name}</b><small>{exerciseProgress}/{training.exercises.length} exercícios concluídos</small></span><strong>Treino ›</strong></button>
   {weekday===1||weekday===3||weekday===4?<div className="agenda-note"><span><b>Cardio · 20 min</b><small>{weekday===1?'Segunda':weekday===3?'Quarta':'Quinta'}</small></span><span>Planejado</span></div>:null}
   {weekday===3?<button className="agenda-row" onClick={openPrep}><span><b>Preparo da semana</b><small>Quarta-feira</small></span><strong>Ver preparo ›</strong></button>:null}
  </section>}
  {weekday===0&&<section className="card today-agenda"><h2>Domingo · descanso</h2><div className="agenda-note"><span><b>Cardio</b><small>Registre sua atividade</small></span><span>Opcional</span></div><button className="agenda-row" onClick={openPrep}><span><b>Preparo da semana</b><small>Organize as refeições</small></span><strong>Ver preparo ›</strong></button></section>}
  {!localToday&&<section className="card today-agenda"><h2>Refeições previstas</h2>{menu.map(item=>{const selected=selections.find(entry=>entry.mealId===item.mealId);const choice=item.choices.find(entry=>entry.id===selected?.choiceId)??item.choices[0];return <button className="agenda-row" key={item.mealId} onClick={openMenu}><span><b>{item.time} · {item.label}</b><small>{choice.name}</small></span><strong>Ver ou trocar ›</strong></button>})}</section>}
  <section className="card"><div className="card-heading"><div><p className="eyebrow">PLANEJADO PARA ESTA DATA</p><h2>Resumo nutricional</h2></div><button className="text-button" onClick={openMenu}>Ver ou trocar</button></div><div className="stats nutrition"><div><span>Energia</span><b>{totals.calories} <small>/ {calorieReference}</small></b></div><div><span>Proteína</span><b>{totals.proteinG} <small>/ {settings.goals.proteinG} g</small></b></div></div><p className="muted">Escolher uma refeição não marca seu consumo.</p></section>
  <section className="card habits-card"><div className="card-heading"><div><p className="eyebrow">CHECKLIST MANUAL</p><h2>Metas do dia · {habits.size}/7</h2></div><button className="text-button" onClick={reset}>Reiniciar dia</button></div><p className="muted">Energia de referência: {calorieReference} · Passos da fase: {phase.steps} · Proteína de referência: {settings.goals.proteinG} g.</p><div className="habit-list">{habitDefs.map(habit=><label className="habit-item" key={habit.id}><input type="checkbox" checked={habits.has(habit.id)} onChange={()=>toggleHabit(habit.id)}/><span>{habit.label}</span></label>)}</div>{message&&<p role="status" className="muted">{message}</p>}</section>
  <section className="card today-shortcuts"><h2>Atalhos do plano</h2><div className="rows"><button onClick={()=>setTab('Treino')}>Treino<span>›</span></button><button onClick={openMenu}>Alimentação<span>›</span></button><button onClick={()=>{setTab('Alimentação');setMealTab('Compras')}}>Compras da semana<span>Ver lista ›</span></button>{weekday===3||weekday===0?<button onClick={openPrep}>Preparo<span>›</span></button>:null}<button onClick={()=>setTab('Evolução')}>Evolução<span>›</span></button></div></section>
  </>;
}
