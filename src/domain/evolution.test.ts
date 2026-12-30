import assert from 'node:assert/strict';
import {parsePositiveDecimal,weeklyWeights} from './evolution';
import type {DayRecord} from './plan';
const base:DayRecord={planRevision:1,exercises:[],cardio:null,mealOptions:[],habits:[],weight:null,waist:null,photoConfirmed:false};
assert.equal(parsePositiveDecimal('80,5'),80.5);assert.equal(parsePositiveDecimal(' 80.5 '),80.5);assert.equal(parsePositiveDecimal('0'),null);assert.equal(parsePositiveDecimal('-2'),null);assert.equal(parsePositiveDecimal('1,2.3'),null);
const result=weeklyWeights([{date:'2026-01-05',record:{...base,weight:80}},{date:'2026-01-07',record:{...base,weight:81}},{date:'2026-01-12',record:{...base,waist:85}}],'2026-01-05');
assert.equal(result[0].average,80.5);assert.equal(result[0].count,2);assert.equal(result[1].average,null);assert.equal(result[1].count,0);
const edited=weeklyWeights([{date:'2026-01-05',record:{...base,weight:79}},{date:'2026-01-07',record:{...base,weight:81}}],'2026-01-05');assert.equal(edited[0].average,80);
console.log('evolution: decimal validation, weekly mean, edits, gaps and independent waist passed');
