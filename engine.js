"use strict";
function int(min,max,rng=Math.random){return min+Math.min(max-min,Math.floor(rng()*(max-min+1)))}

function sample(items,n,rng=Math.random){const a=items.slice();for(let i=0;i<n;i++){const j=int(i,a.length-1,rng);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}

function surprise(names,rng=Math.random){return sample(names,int(0,names.length,rng),rng)}

function resolveSlots(entries,slots,rng=Math.random){const vals=new Map(entries.map(e=>[e.v,e]));const taken=new Set();for(const s of slots){if(s.mode==="manual"){if(!vals.has(s.value))throw new Error("Choose a listed entry for each manual slot.");if(taken.has(s.value))throw new Error("Manual slots must have distinct entries.");taken.add(s.value)}}const pool=entries.filter(e=>!taken.has(e.v));const random=sample(pool,slots.filter(s=>s.mode!=="manual").length,rng);let i=0;return slots.map(s=>s.mode==="manual"?vals.get(s.value):random[i++])}

function clean(v){return String(v).replace(/\{\{[^{}]*?"([^"]+)"\s*\}\}/g,"$1").replace(/â/g,"’").replace(/â/g,"–").replace(/â/g,"—")}

function refinements(category,raw){
 const v=clean(raw), lower=v.toLowerCase();let choices=[],note="";
 const cast={"free action":"Free Action","reaction":"Reaction","single action":"1 action","one action":"1 action","two actions":"2 actions","three actions":"3 actions","2 rounds":"2 rounds"};
 const actionOrder=["single action","two actions","three actions"];
 const uniq=a=>[...new Set(a)];
 const seq=(a,b,step=1)=>{if(!Number.isInteger(a)||!Number.isInteger(b)||b<a||(b-a)/step>10000)return [];const out=[];for(let i=a;i<=b;i+=step)out.push(i);if(out.at(-1)!==b)out.push(b);return out};
 const num=s=>Number(String(s).replace(/,/g,""));
 if(/^Cast/.test(category)){
  const parts=lower.split(/\s+or\s+/);if(parts.length>1&&parts.every(x=>cast[x]))choices=parts.map(x=>cast[x]);
  const m=lower.match(/^(single action|two actions|three actions) to (single action|two actions|three actions)$/);
  if(m)choices=actionOrder.slice(actionOrder.indexOf(m[1]),actionOrder.indexOf(m[2])+1).map(x=>cast[x]);
  if(lower==="two actions to 2 rounds"){choices=["2 actions","3 actions","1 round","2 rounds"];note="Choose an elapsed casting cost. The original spell may impose additional timing conditions."}
 }
 if(!choices.length&&/^(Range|Area|Duration|Targets|Cast)/.test(category)){
  // Whole alternatives with explicit quantities, units or spell geometry. Preserve suffixes and do not split ordinary descriptive target prose.
  const m=v.match(/^(\d[\d,]*)\s*(?:to|–|—|-)\s*(\d[\d,]*)\s+(.+)$/i);
  if(m){const step=/^(?:feet|foot|ft\.?)(?:\s|$)/i.test(m[3])?5:1;choices=seq(num(m[1]),num(m[2]),step).map(n=>n+" "+m[3]);}
  if(!choices.length){const m=v.match(/^(\d+)\s+or\s+(\d+)\s*(.*)$/i);if(m)choices=[m[1],m[2]].map(n=>[n,m[3]].filter(Boolean).join(" "));}
  if(!choices.length){const m=v.match(/^(.*?)\bup to\s+(?:a\s+)?(\d[\d,]*)([- ](?:foot|feet|ft\.?|miles?|mi\.?|rounds?|minutes?|hours?|days?|weeks?|months?|years?)\b.*)$/i);
   if(m&&!/\b(?:or|and|see text|see below)\b/i.test(m[1]+m[3])){const max=num(m[2]),step=/^[- ](?:foot|feet|ft\.?)/i.test(m[3])?5:1;const start=Math.min(step,max);const sustain=/sustain/i.test(m[1]);const prefix=m[1]+(sustain?"up to ":"");const time=m[3].match(/^ (rounds?|minutes?|hours?|days?|weeks?|months?|years?)(.*)$/i);if(time&&/^Duration/.test(category)){let amount=max,unit=time[1].toLowerCase().replace(/s$/,"");if(max===1&&unit==="minute"){amount=10;unit="round"}else if(max===1&&unit==="hour"){amount=60;unit="minute"}else if(max===1&&unit==="day"){amount=24;unit="hour"}else if(max===1&&unit==="week"){amount=7;unit="day"}choices=seq(1,amount).map(n=>prefix+n+" "+unit+(n===1?"":"s")+time[2]);}else choices=seq(start,max,step).map(n=>prefix+n+m[3]);note=sustain?"Select the duration cap; the spell still requires sustaining.":"Choose a concrete value up to the printed maximum (minimum positive grid increment).";}}
  if(!choices.length&&/^Targets|^Area - Count/.test(category)){const m=v.match(/^(you and )?up to\s+(\d+)(.*)$/i);if(m&&!/\b(?:or|and|see text|see below)\b/i.test(m[3])){choices=seq(1,num(m[2])).map(n=>(m[1]||"")+n+m[3]);note="Choose a positive count up to the printed maximum.";}}
  if(!choices.length&&/^Range/.test(category)&&/^touch or \d[\d,]* feet(?: \(see text\))?$/i.test(v))choices=["touch",v.replace(/^touch or /i,"")];
  if(!choices.length&&/^Area/.test(category)&&/\bor\b/i.test(v)){const a=v.replace(/,\s*or\s+/gi,", ").split(/\s+or\s+|,\s+/i);if(a.length>1&&a.every(x=>/^\d[\d,]*-foot(?:-radius)? (?:burst|cone|line|emanation)$/i.test(x)))choices=a;}
  if(!choices.length&&/^Duration/.test(category)&&/^\d+ (?:rounds?|minutes?|hours?|days?) or \d+ (?:rounds?|minutes?|hours?|days?)$/i.test(v))choices=v.split(/\s+or\s+/i);
 }
 choices=uniq(choices);
 if(choices.length<2)return {choices:[],note:/\b(?:varies|see text|see below|or more|or longer|conditional|up to|or)\b/i.test(v)?"No unambiguous bounded numeric choice was inferred; retain the printed entry and adjudicate if needed.":""};
 return {choices,note:note||"Select a specific value or explicit alternative from this entry."}
}
