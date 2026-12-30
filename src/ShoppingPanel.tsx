import {useEffect,useMemo,useState} from 'react';
import {localRepository,plan,weekMonday,type WeekRecord} from './domain/plan';
import type {LocalDate} from './domain/calendar';

type ShoppingItem={id:string;category:string;name:string;quantity:string};
const items=plan.shopping as ShoppingItem[];
const categories=[...new Set(items.map(item=>item.category))];
const prep=plan.prep as Array<{id:string;day:string;name:string;durationMinutes:string|null;sessionDurationMinutes?:string}>;
export function ShoppingPanel({date,view}:{date:LocalDate;view:'Compras'|'Preparo'}){
 const monday=useMemo(()=>weekMonday(date),[date]);
 const [loaded,setLoaded]=useState<{monday:string;record:WeekRecord|null}|null>(null);
 const [message,setMessage]=useState('');
 useEffect(()=>{let active=true;void localRepository.getWeek(monday).then(record=>{if(active){setLoaded({monday,record});setMessage('')}});return()=>{active=false}},[monday]);
 const record=loaded?.monday===monday?loaded.record:null;const ready=loaded?.monday===monday;
 const checked=useMemo(()=>new Set((record?.shopping??[]).flatMap((entry:unknown)=>typeof entry==='string'?[entry]:entry&&typeof entry==='object'&&'id'in entry&&'checked'in entry&&(entry as {checked?:boolean}).checked?[(entry as {id:string}).id]:[])),[record]);
 const save=async(next:Set<string>)=>{if(!ready)return;const shopping=items.filter(item=>next.has(item.id)).map(item=>({id:item.id,checked:true}));const updated:WeekRecord={planRevision:plan.revision,shopping,...(record?.notes?{notes:record.notes}:{})};await localRepository.saveWeek(monday,updated);setLoaded({monday,record:updated});setMessage('Lista salva nesta semana.')};
 const toggle=(id:string)=>{const next=new Set(checked);if(next.has(id))next.delete(id);else next.add(id);void save(next)};
 const fullText=items.map(item=>`${item.quantity} ${item.name}`).join('\n');
 const [fallback,setFallback]=useState('');
 const copy=async()=>{try{if(!navigator.clipboard?.writeText)throw new Error();await navigator.clipboard.writeText(fullText);setFallback('');setMessage('Lista completa copiada.')}catch{setFallback(fullText);setMessage('Cópia indisponível. Selecione o texto abaixo e copie.')}};
 const clear=()=>{if(!window.confirm(`Limpar as marcações da semana de ${monday}?`))return;void save(new Set())};
 if(!ready)return <section className="card" role="status">Carregando {view.toLowerCase()} desta semana…</section>;
 if(view==='Preparo')return <section className="card shopping-card"><p className="eyebrow">AGENDA SEMANAL</p><h2>Preparo</h2>{prep.map((task,index)=>{const firstForDay=prep.findIndex(item=>item.day===task.day)===index;const duration=firstForDay?(task.sessionDurationMinutes??task.durationMinutes):null;return <article className="prep-task" key={task.id}><p className="eyebrow">{task.day}{duration?` · ${duration}`:''}</p><h3>{task.name}</h3></article>})}<div className="prep-notes"><h3>Notas do plano</h3><p>Desfie frango para tapiocas, wraps e sanduíches. Divida o patinho entre hambúrguer e carne moída. Congele as porções que excederem os próximos três dias.</p></div></section>;
 return <section className="card shopping-card"><div className="card-heading"><div><p className="eyebrow">SEMANA DE {monday}</p><h2>Lista de compras</h2></div><strong>{checked.size}/{items.length}</strong></div><p className="muted">Lista fixa para uma pessoa. Trocas individuais no cardápio não recalculam as compras.</p>{categories.map(category=><section className="shopping-group" key={category}><h3>{category}</h3>{items.filter(item=>item.category===category).map(item=><label className="shopping-item" key={item.id}><input type="checkbox" checked={checked.has(item.id)} onChange={()=>toggle(item.id)}/><span><b>{item.quantity}</b> {item.name}</span></label>)}</section>)}<button className="primary" type="button" onClick={()=>void copy()}>Copiar lista completa</button>{fallback&&<textarea className="copy-fallback" aria-label="Lista completa para selecionar e copiar" readOnly value={fallback} onFocus={event=>event.currentTarget.select()}/>}<button className="text-button" type="button" onClick={clear}>Limpar marcações desta semana</button><p role="status" className="muted">{message}</p></section>;
}
