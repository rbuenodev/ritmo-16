import type {DayRecord,LocalSettings} from './plan';

export type MealSlot='breakfast'|'lunch'|'snack'|'dinner'|'bedtime';
export type MealChoice={id:string;letter:string;name:string;portion:string;calories:number;proteinG:number};
export type MealDefinition={id:string;mealId:string;time:string;label:string;choices:MealChoice[]};
export type MealSelection={mealId:string;choiceId:string;portions:number};
export type StoredMealSelection=Partial<MealSelection>&{mealId?:string;id?:string;portion?:number;portions?:number};

export const menu:MealDefinition[]=[
 {id:'breakfast',mealId:'meal-breakfast',time:'08h15',label:'Pós-treino',choices:[
  {id:'breakfast-a',letter:'A',name:'Pão com ovos',portion:'2 ovos, 2 fatias de pão integral, 1 banana, 30 g whey, 200 ml leite desnatado',calories:560,proteinG:47},
  {id:'breakfast-b',letter:'B',name:'Tapioca com ovos',portion:'60 g goma, 2 ovos, 20 g requeijão light, 1 banana, 30 g whey, 200 ml leite desnatado',calories:610,proteinG:44},
  {id:'breakfast-c',letter:'C',name:'Vitamina',portion:'40 g whey, 300 ml leite desnatado, 1 banana, 50 g aveia, 15 g pasta de amendoim',calories:630,proteinG:54}]},
 {id:'lunch',mealId:'meal-lunch',time:'12h00',label:'Almoço',choices:[
  {id:'lunch-a',letter:'A',name:'Frango com arroz',portion:'150 g frango, 230 g arroz, 150 g legumes, 10 g azeite',calories:685,proteinG:55},
  {id:'lunch-b',letter:'B',name:'Patinho com batata',portion:'150 g patinho moído, 350 g batata inglesa, 150 g legumes, 10 g azeite',calories:690,proteinG:51},
  {id:'lunch-c',letter:'C',name:'Tilápia com arroz',portion:'180 g tilápia, 230 g arroz, 150 g legumes, 10 g azeite',calories:665,proteinG:55},
  {id:'lunch-d',letter:'D',name:'Macarrão à bolonhesa',portion:'200 g macarrão, 150 g patinho, 100 g molho de tomate, 5 g azeite',calories:700,proteinG:51}]},
 {id:'snack',mealId:'meal-snack',time:'15h30',label:'Lanche',choices:[
  {id:'snack-a',letter:'A',name:'Iogurte, aveia e maçã',portion:'1 iogurte proteico (15 g proteína), 30 g aveia, 1 maçã',calories:300,proteinG:19},
  {id:'snack-b',letter:'B',name:'Sanduíche de frango',portion:'2 fatias pão integral, 60 g frango desfiado, 20 g requeijão light, 1 maçã',calories:330,proteinG:25},
  {id:'snack-c',letter:'C',name:'Shake',portion:'30 g whey, 200 ml leite desnatado, 1 banana',calories:280,proteinG:31}]},
 {id:'dinner',mealId:'meal-dinner',time:'19h00',label:'Jantar',choices:[
  {id:'dinner-a',letter:'A',name:'Tapioca de frango',portion:'80 g goma, 130 g frango desfiado, 30 g cream cheese, rúcula',calories:490,proteinG:43},
  {id:'dinner-b',letter:'B',name:'Wrap de frango',portion:'2 Rap10, 130 g frango, 30 g requeijão light, alface e tomate',calories:520,proteinG:49},
  {id:'dinner-c',letter:'C',name:'Hambúrguer',portion:'1 pão de hambúrguer, 150 g patinho, 1 fatia muçarela, alface e tomate',calories:550,proteinG:49},
  {id:'dinner-d',letter:'D',name:'Patinho com batata',portion:'130 g patinho, 250 g batata, salada, 10 g azeite',calories:550,proteinG:44},
  {id:'dinner-e',letter:'E',name:'Macarrão à bolonhesa',portion:'150 g macarrão, 130 g patinho, 100 g molho de tomate',calories:560,proteinG:44},
  {id:'dinner-f',letter:'F',name:'Frango com arroz',portion:'130 g frango, 180 g arroz, salada, 10 g azeite',calories:560,proteinG:46}]},
 {id:'bedtime',mealId:'meal-bedtime',time:'21h30',label:'Ceia opcional',choices:[
  {id:'bedtime-a',letter:'A',name:'Castanhas',portion:'20 g',calories:120,proteinG:4},
  {id:'bedtime-b',letter:'B',name:'Iogurte proteico',portion:'1 unidade',calories:110,proteinG:15},
  {id:'bedtime-c',letter:'C',name:'Leite desnatado',portion:'200 ml',calories:70,proteinG:7},
  {id:'bedtime-d',letter:'D',name:'Banana com pasta de amendoim',portion:'1 banana e 15 g pasta de amendoim',calories:180,proteinG:5}]}
];

export const weeklySuggestions=[['A','A','A','A'],['B','B','B','B'],['C','A','A','C'],['A','D','C','A'],['B','C','A','C'],['A','A','B','E'],['C','B','A','D']] as const;
export const defaultDayRecord:DayRecord={planRevision:1,exercises:[],cardio:null,mealOptions:[],habits:[],weight:null,waist:null,photoConfirmed:false};
export function suggestionForWeekday(weekday:number):MealSelection[]{return menu.slice(0,4).map((meal,index)=>({mealId:meal.mealId,choiceId:meal.choices.find(choice=>choice.letter===weeklySuggestions[weekday]?.[index])?.id??meal.choices[0].id,portions:1}))}
export function selectionsFromRecord(record:DayRecord|null,weekday:number):MealSelection[]{const defaults=suggestionForWeekday(weekday);if(!record?.mealOptions.length)return defaults;const stored=record.mealOptions as StoredMealSelection[];const normalized=stored.flatMap(saved=>{const mealId=saved.mealId??saved.id;const meal=menu.find(item=>item.mealId===mealId);if(!meal)return [];const portions=saved.portions??saved.portion??1;const choiceId=meal.choices.some(choice=>choice.id===saved.choiceId)?saved.choiceId!:meal.choices[0].id;return [{mealId:meal.mealId,choiceId,portions:Number.isFinite(portions)&&portions>0?portions:1}]});return defaults.map(item=>normalized.find(saved=>saved.mealId===item.mealId)??item).concat(normalized.filter(saved=>saved.mealId==='meal-bedtime'))}
export function scalePortion(portion:string,portions:number):string{return portion.replace(/(?<![\p{L}\p{N}])\d+(?:\.\d+)?/gu,amount=>String(Number((Number(amount)*portions).toFixed(2))))}
export function calculateMenu(selections:MealSelection[]){const lines=selections.flatMap(selection=>{const meal=menu.find(item=>item.mealId===selection.mealId);const choice=meal?.choices.find(item=>item.id===selection.choiceId);return choice?[{meal,choice,portions:selection.portions,portion:scalePortion(choice.portion,selection.portions),calories:choice.calories*selection.portions,proteinG:choice.proteinG*selection.portions}]:[]});return {lines,calories:Math.round(lines.reduce((sum,line)=>sum+line.calories,0)),proteinG:Math.round(lines.reduce((sum,line)=>sum+line.proteinG,0))}}
export function menuTarget(calories:string,week:number,settings:LocalSettings){if(week<=2)return {calories:[2200],protein:settings.goals.proteinG};const range=[...calories.matchAll(/\d[\d.]*/g)].map(match=>Number(match[0].replaceAll('.',''))).filter(Number.isFinite);return {calories:range,protein:settings.goals.proteinG}}
export function selectionText(date:string,selections:MealSelection[]){const total=calculateMenu(selections);return [`Cardápio de ${date}`,'06h45 Pré-treino em jejum: água 300–500 ml; café sem açúcar opcional.', ...total.lines.map(line=>`${line.meal!.time} ${line.meal!.label} · ${line.choice.letter} ${line.choice.name} · ${line.portion}${line.portions===1?'':` · ${line.portions} porções`} · ${Math.round(line.calories)} kcal / ${Math.round(line.proteinG)} g proteína`),`Total: ${total.calories} kcal / ${total.proteinG} g proteína`,'Carnes, arroz, macarrão e batatas pesados prontos. Estimativas variam conforme marca e preparo.'].join('\n')}
