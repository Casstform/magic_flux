"use strict";
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x};
const btn=(txt,fn)=>{const b=el("button",txt,"secondary");b.type="button";b.addEventListener("click",fn);return b};
const opt=(select,value,label)=>{const o=el("option",label??String(value));o.value=String(value);select.append(o)};
const empty=msg=>el("div",msg,"empty");
const steps=["Parameters","Quantities","Entries","Refinement","Results"];
const desc=[
["Choose the parameters","Include any categories you want to affect. Surprise me picks from standard categories only. You can add exceptional categories yourself."],
["Set the quantities","For each included category, choose how many distinct entries to generate. Zero means this category contributes nothing. Random quantities run from zero to each maximum. Selecting Trigger adds a Reaction."],
["Choose the entries","Choose Manual to pick from the list or enter your own text. Random slots are filled when you continue."],
["Refine the components","Choose a detail for each applicable entry, roll it randomly, or keep your original choice. Custom entries accept an optional refinement."],
["Your Magic Flux","Independent effects for the Forest District."]];
let banks=[],byName=new Map(),step=0,selected=new Set(),quantities=new Map(),slots=new Map(),resolved=new Map(),refineState=new Map(),results=[];
const key=(name,i)=>JSON.stringify([name,i]);
const chosen=()=>banks.filter(b=>selected.has(b.name));
const active=()=>chosen().filter(b=>(quantities.get(b.name)??1)>0);
const count=b=>quantities.get(b.name)??1;
const numSlots=()=>active().reduce((n,b)=>n+count(b),0);
function note(msg){$("error").textContent=msg||""}
function summary(){const n=selected.size,s=numSlots();$("summary").textContent=step===0?n+" / "+banks.length+" included":step===1||step===2?s+" entry slots":step===3?resolvedCount()+" entries selected":results.length+" results"}
function resolvedCount(){return active().reduce((n,b)=>n+(resolved.get(b.name)?.entries.length||0),0)}
function initSlots(b){let a=slots.get(b.name)||[];a=a.slice(0,count(b));while(a.length<count(b))a.push({mode:"random",value:""});slots.set(b.name,a);return a}
function setCount(b,n){quantities.set(b.name,Math.min(maximum(b),n));initSlots(b);resolved.delete(b.name);summary()}
function clearGroup(b){slots.set(b.name,Array.from({length:count(b)},()=>({mode:"random",value:""})));resolved.delete(b.name)}
function header(){beginning.disabled=false;end.hidden=roll.hidden=step===4;beginning.hidden=step===4;const nav=$("progress");nav.replaceChildren();steps.forEach((name,i)=>{const li=el("li");if(i===step){li.className="current";li.setAttribute("aria-current","step")}else if(i<step)li.className="done";li.append(el("span","STEP "+(i+1)),el("strong",name));nav.append(li)});$("step-kicker").textContent="STEP "+(step+1)+" OF 5";$("step-title").textContent=desc[step][0];$("intro").textContent=desc[step][1];$("back").disabled=step===0;$("next").disabled=false;$("next").textContent=["Continue to quantities","Continue to entries","Resolve entries","Generate flux","Start again"][step]}
function render(focus=false){note("");header();const c=$("content");c.replaceChildren();[renderCategories,renderQuantities,renderSlots,renderRefinements,renderResults][step](c);summary();if(focus){$("step-title").focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"})}}
function renderCategories(c){const t=el("div",null,"toolbar");t.append(btn("Select all",()=>{selected=new Set(banks.map(b=>b.name));render()}),btn("Select none",()=>{selected.clear();render()}),btn("✧ Surprise me",()=>{selected=new Set(surprise(banks.map(b=>b.name)));render()}));const search=el("input");search.type="search";search.placeholder="Find a parameter…";search.setAttribute("aria-label","Find a parameter");t.append(search);c.append(t);for(const special of [false,true]){
 const section=el("section"),grid=el("div",null,"grid");
 section.append(el("h3",special?"Exceptional Categories":"Standard Categories","section-title"),grid);
 for(const b of banks.filter(b=>exceptional.includes(b.name)===special)){
  const l=el("label",null,"category"),cb=el("input");
  cb.type="checkbox";cb.checked=selected.has(b.name);
  cb.onchange=()=>{cb.checked?selected.add(b.name):selected.delete(b.name);summary()};
  const tx=el("div");
  tx.append(el("strong",b.name),el("small",b.entries.length.toLocaleString()+" outcomes"));
  l.append(cb,tx);grid.append(l);l.dataset.search=b.name.toLowerCase()
 }
 search.addEventListener("input",()=>{
  const q=search.value.trim().toLowerCase();
  for(const l of grid.children)l.hidden=!l.dataset.search.includes(q);
  section.hidden=!grid.querySelector(".category:not([hidden])")
 });
 c.append(section)
}}
function renderQuantities(c){if(!chosen().length){c.append(empty("No parameters selected. Continue to generate a quiet day with no magic flux."));return}const controls=el("div",null,"toolbar");controls.append(btn("Randomize all quantities",()=>{for(const b of chosen())setCount(b,randomCount(b));render()}),btn("Set all to 1",()=>{for(const b of chosen())setCount(b,1);render()}),btn("Set all to 0",()=>{for(const b of chosen())setCount(b,0);render()}));c.append(controls);
for(const [i,b] of chosen().entries()){const r=el("div",null,"quantity"),label=el("label",b.name);if(b.name==="Targets")label.append(el("small","Choose how many details to refine. Choose up to 2."));
label.htmlFor="q"+i;label.append(el("small","0–"+maximum(b)+" entries"));const sel=el("select");sel.id="q"+i;for(let n=0;n<=maximum(b);n++)opt(sel,n);sel.value=String(count(b));sel.addEventListener("change",()=>setCount(b,Number(sel.value)));const random=btn("Random",()=>{const n=randomCount(b);setCount(b,n);sel.value=String(n)});random.setAttribute("aria-label","Random quantity for "+b.name);r.append(label,sel,random);c.append(r)}}
function renderSlots(c){if(!active().length){c.append(empty("No entry slots to fill."));return}const t=el("div",null,"toolbar");t.append(btn("Make all slots random",()=>{active().forEach(clearGroup);render()}));c.append(t);const tip=el("p","Manual accepts a listed value or your own wording. Random slots are drawn when you continue. Large categories are collapsed initially.","muted");c.append(tip);
for(const [bi,b] of active().entries()){const a=initSlots(b);const group=el("details",null,"group");group.open=active().length<=4&&a.length<=20;const s=el("summary",b.name);s.append(el("span",a.length+" slots"));group.append(s);const body=el("div",null,"group-body");if(b.name==="Targets")body.append(el("p","Pick a detail per slot. For example, choose Type here to select Creature or Object in Refinement.","muted"));
body.append(btn("Randomize all "+b.name+" slots",()=>{clearGroup(b);render()}));const dl=el("datalist");dl.id="entries-"+bi;for(const e of b.entries){const o=el("option");o.value=e.v;o.label=clean(e.v);dl.append(o)}body.append(dl);
let offset=0;
const page=el("div"),paging=el("div",null,"toolbar");
body.append(page,paging);
function showPage(){
 page.replaceChildren();paging.replaceChildren();
 if(a.length>50){
   const prev=btn("Previous",()=>{offset-=50;showPage();s.scrollIntoView()});
   const next=btn("Next slots",()=>{offset+=50;showPage();s.scrollIntoView()});
   prev.disabled=!offset;next.disabled=offset+50>=a.length;
   paging.append(prev,el("span",(offset+1)+"–"+Math.min(offset+50,a.length)+" of "+a.length),next);
 }
 a.slice(offset,offset+50).forEach((slot,j)=>{const i=j+offset;const r=el("div",null,"slot");const label=el("label","Slot "+(i+1));label.htmlFor="mode-"+bi+"-"+i;const mode=el("select");mode.id=label.htmlFor;mode.setAttribute("aria-label",b.name+" slot "+(i+1)+" mode");opt(mode,"random","Random");opt(mode,"manual","Manual");mode.value=slot.mode;const box=el("div",null,"manual-box");box.hidden=slot.mode!=="manual";const inp=el("input");inp.type="text";inp.setAttribute("list",dl.id);inp.autocomplete="off";inp.placeholder="Type to search "+b.name;inp.value=slot.value;inp.setAttribute("aria-label",b.name+" slot "+(i+1)+" entry");const help=el("small","Pick a suggestion or type a custom entry.");const openList=el("select");openList.setAttribute("aria-label","Browse all "+b.name+" entries for slot "+(i+1));opt(openList,"","Browse entries…");let populated=false;function populate(){if(populated)return;for(const e of b.entries)opt(openList,e.v,clean(e.v));openList.value=slot.value;populated=true}openList.addEventListener("pointerdown",populate,{once:true});openList.addEventListener("focus",populate,{once:true});openList.addEventListener("change",()=>{inp.value=openList.value;slot.value=inp.value.trim();resolved.delete(b.name);note("")});box.append(inp,help,openList);mode.addEventListener("change",()=>{slot.mode=mode.value;box.hidden=slot.mode!=="manual";resolved.delete(b.name);note("")});inp.addEventListener("input",()=>{slot.value=inp.value.trim();resolved.delete(b.name);if(populated)openList.value=slot.value;note("")});r.append(label,mode,box);page.append(r)});}showPage();group.append(body);c.append(group)}}
function resolveAll(){for(const b of active()){const a=initSlots(b),signature=JSON.stringify(a),cached=resolved.get(b.name);if(cached?.signature===signature)continue;try{const entries=resolveSlots(b.entries,a);resolved.set(b.name,{signature,entries});refineState.delete(key(b.name,"join"));for(let i=0;i<entries.length;i++)refineState.delete(key(b.name,i))}catch(e){throw new Error(b.name+": "+e.message)}}}
function makeRefinement(b,e,i){const k=key(b.name,i),rules=e.custom?{choices:[],note:"Optional detail for your custom entry."}:{choices:b.options[e.v]||[],note:""};let state=refineState.get(k);if(!state||state.raw!==e.v){state={raw:e.v,mode:rules.choices.length?"random":"keep",value:rules.choices[0]||"",rolled:null};refineState.set(k,state)}return {rules,state}}
function targetControls(row,facet,state){
 const controls=el("div",null,"controls");
 const fields=el("div",null,"controls");
 row.append(controls,fields);
 function select(parent,label,options,current,onChange){
  const input=el("select");
  input.setAttribute("aria-label","Target "+label);
  for(const item of options)opt(input,item);
  input.value=current;
  input.onchange=()=>{state.rolled=null;onChange(input.value)};
  parent.append(input);
 }
 function draw(){
  fields.replaceChildren();
  if(state.mode!=="manual")return;
  select(fields,facet,targetOptions[facet],state.value,v=>{
   state.value=v;state.detail=null;draw()
  });
  if(facet==="Restrictions"){
   const options=restrictionDetails[state.value];
   state.detail??=options[0];
   select(fields,state.value,options,state.detail,v=>state.detail=v);
  }
 }
 const mode=el("select");
 mode.setAttribute("aria-label","Target "+facet+" refinement mode");
 opt(mode,"random","Random refinement");opt(mode,"manual","Choose value");opt(mode,"keep","Keep original");
 mode.value=state.mode;
 mode.onchange=()=>{state.mode=mode.value;state.rolled=null;draw()};
 controls.append(mode);
 draw();
}
function targetResult(facet,state){
 if(state.rolled!==null&&state.mode==="random")return state.rolled;
 const random=state.mode==="random";
 const pick=items=>items[int(0,items.length-1)];
 const choice=random?pick(targetOptions[facet]):state.value;
 let result=choice;
 if(facet==="Restrictions"){
  const options=restrictionDetails[choice];
  result=choice+" ("+(random?pick(options):state.detail||options[0])+")";
 }
 if(random)state.rolled=result;
 return result;
}
function connection(b){
 const k=key(b.name,"join");
 if(!refineState.has(k))refineState.set(k,{choice:"random",rolled:null});
 return refineState.get(k);
}
function joinControl(b){
 const state=connection(b),label=el("label","Connect the two "+b.name.toLowerCase()+" entries","join");
 const select=el("select");
 select.setAttribute("aria-label",b.name+" connector");
 opt(select,"random","Random connector");
 for(const v of connectors)opt(select,v);
 select.value=state.choice;
 select.onchange=()=>{state.choice=select.value;state.rolled=null};
 label.append(select);
 return label;
}
function finishResults(skip){
 for(const b of active()){
  if(!paired.includes(b.name))continue;
  const pair=results.filter(r=>r.category===b.name);
  if(pair.length!==2)continue;
  const state=connection(b);
  if(state.choice!=="random"&&step===3)pair[1].connector=state.choice;
  else if(!skip)pair[1].connector=state.rolled??=connectors[int(0,2)];
 }
 if(results.some(r=>r.category==="Trigger")&&!results.some(r=>r.category==="Cast"&&r.value.trim().toLowerCase()==="reaction")){
  results.push({category:"Cast",slot:1+results.filter(r=>r.category==="Cast").length,value:"Reaction",original:"Reaction",selection:"trigger",refinement:"keep",note:"Required by Trigger",url:""});
 }
}
function renderRefinements(c){let total=0,ambiguous=0,joins=0;for(const b of active()){const entries=resolved.get(b.name)?.entries||[],group=el("details",null,"group");let editable=0;const body=el("div",null,"group-body");entries.forEach((e,i)=>{let {rules,state}=makeRefinement(b,e,i);if(!rules.choices.length&&!rules.note)return;const r=el("div",null,"refine");r.append(el("p","Slot "+(i+1)+": "+clean(e.v)),el("small",rules.note));if(e.custom){
 editable++;total++;
 const field=el("input");field.placeholder="Optional refinement";
 field.setAttribute("aria-label",b.name+" slot "+(i+1)+" custom refinement");
 field.value=state.value;
 field.oninput=()=>{state.value=field.value;state.mode=state.value.trim()?"custom":"keep"};
 r.append(field)
}else if(b.name==="Targets"){
 editable++;total++;targetControls(r,e.v,state);
}else if(rules.choices.length){editable++;total++;const ctr=el("div",null,"controls"),mode=el("select"),value=el("select");mode.setAttribute("aria-label",b.name+" slot "+(i+1)+" refinement mode");value.setAttribute("aria-label",b.name+" slot "+(i+1)+" concrete value");opt(mode,"random","Random refinement");opt(mode,"manual","Choose value");opt(mode,"keep","Keep original");for(const v of rules.choices)opt(value,v);mode.value=state.mode;value.value=state.value;value.disabled=state.mode!=="manual";mode.addEventListener("change",()=>{state.mode=mode.value;state.rolled=null;value.disabled=state.mode!=="manual"});value.addEventListener("change",()=>{state.value=value.value;state.rolled=null});ctr.append(mode,value);r.append(ctr)}else ambiguous++;body.append(r)});if(entries.length===2&&paired.includes(b.name)){body.append(joinControl(b));joins++;group.open=true}if(body.childElementCount){const title=el("summary",b.name);title.append(el("span",editable+" refinable"+(entries.length===2&&paired.includes(b.name)?" + connector":"")));group.append(title,body);group.open=group.open||editable>0;c.append(group)}}const intro=el("div",total+" refinable slot"+(total===1?"":"s")+(joins?" · "+joins+" connector"+(joins===1?"":"s"):"")+" · "+ambiguous+" conditional or ambiguous entries retained as printed.","notice");c.prepend(intro);if(!total&&!ambiguous&&c.childElementCount===1)c.append(empty("All selected entries are already fixed. Continue to see your results."))}
function finalize(skip=false){results=[];for(const b of active()){const a=initSlots(b),entries=skip&&step===2?a.map(s=>s.mode==="manual"&&s.value?(b.entries.find(e=>e.v===s.value)||{v:s.value,custom:true}):null):resolved.get(b.name)?.entries||[];entries.forEach((e,i)=>{
 if(!e)return;
 let {rules,state}=makeRefinement(b,e,i);
 let value=clean(e.v);
 if(skip&&step===2)state={...state,mode:"keep"};if(state.mode==="custom")value+=" ("+state.value.trim()+")";
 else if(skip&&(step===2||state.mode==="random")){}
 else if(b.name==="Targets"&&!e.custom&&state.mode!=="keep")value=targetResult(e.v,state);
 else if(rules.choices.length&&state.mode==="manual")value=state.value;else if(rules.choices.length&&state.mode==="random"){state.rolled??=rules.choices[int(0,rules.choices.length-1)];value=state.rolled}results.push({category:b.name,slot:i+1,value,original:clean(e.v),selection:a[i].mode,refinement:skip&&(step===2||state.mode==="random")?"keep":state.mode,note:e.custom?"":rules.note,url:e.url||"",...(e.homebrew?{homebrew:true}:{})})})}finishResults(skip)}
function formatResults(){return ["Magic Flux — Gaileia / Forest District",new Date().toLocaleDateString(),...(results.length?results.map(r=>(r.connector?r.connector+" ":"")+r.category+" ["+r.slot+"]: "+r.value+(r.value!==r.original?" (from "+r.original+")":"")+(r.note?" — "+r.note:"")):["No magic flux."]),""].join("\n")}
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type}));const a=el("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function renderResults(c){const head=el("div",null,"result-head");head.append(btn("Copy results",async()=>{try{await navigator.clipboard.writeText(formatResults());$("summary").textContent="Copied"}catch(e){download("magic-flux.txt",formatResults(),"text/plain")}}),btn("Download text",()=>download("magic-flux.txt",formatResults(),"text/plain")),btn("Download JSON",()=>download("magic-flux.json",JSON.stringify({generatedAt:new Date().toISOString(),results},null,2),"application/json")),btn("Print",()=>window.print()));c.append(head);if(!results.length){c.append(empty("✧ No magic flux — magic behaves normally."));return}const card=el("article",null,"spell");
const groups=new Map();
for(const r of results){
 if(!groups.has(r.category))groups.set(r.category,[]);
 groups.get(r.category).push(r.value);
}
const get=name=>{
 const join=results.find(r=>r.category===name&&r.connector)?.connector;
 return (groups.get(name)||[]).join(join?" "+join+" ":", ");
};
const title=el("h3");
title.append(el("span",get("Cast")),el("span",[get("Spell Type"),get("Rank")].filter(Boolean).join(" ")));
if(get("Cast")||get("Spell Type")||get("Rank"))card.append(title);
if(get("Traits")){
 const tags=el("div",null,"traits");
 for(const v of groups.get("Traits"))tags.append(el("span",v));
 card.append(tags)
}
for(const rows of [
 [["Traditions"],["Domain"],["Cost","Requirements"],["Trigger"]],
 [["Range"],["Area"],["Targets"],["Defense"],["Duration"]],
 [["Damage Type"],["Multiplication Effect"],["Chaos Effect"]],
 [["Heightened"]]
]){
 const section=el("section");
 for(const names of rows){
  const line=el("div");
  for(const name of names.filter(get)){
   if(line.childNodes.length)line.append("; ");
   line.append(el("strong",name+" "));
   if(name==="Chaos Effect"){
    for(const v of groups.get(name))line.append(el("div",v));
   }else line.append(get(name));
  }
  if(line.childNodes.length)section.append(line)
 }
 if(section.childNodes.length)card.append(section)
}
const info=el("details");
info.append(el("summary","Roll details and sources"));
info.ontoggle=()=>{
 if(!info.open||info.children.length>1)return;
 for(const r of results){
  const row=el("div",(r.connector?r.connector+" ":"")+r.category+" "+r.slot+" · "+r.selection+(r.homebrew?" · Gaileian homebrew":"")+" · "+r.original+(r.value!==r.original?" → "+r.value:""));
  if(/^https:\/\/(?:2e\.aonprd\.com|pf2easy\.com|pf2e\.fyi|github\.com|paizo\.com)\//i.test(r.url)){
   const link=el("a","Source");link.href=r.url;link.target="_blank";link.rel="noopener";row.append(" · ",link)
  }
  info.append(row)
 }
};
card.append(info);c.append(card)
}
let returnStep=3;
function reset(){
 selected.clear();quantities.clear();slots.clear();resolved.clear();refineState.clear();
 results=[];step=0;render(true)
}
function finish(skip){
 try{
  if(skip&&step<2) results=[];
  else{
   if(!skip&&step===0){
    for(const b of chosen())setCount(b,randomCount(b));
   }
   if(!skip&&step<=2){
    for(const b of active()){
     for(const slot of initSlots(b))if(!slot.value)slot.mode="random";
    }
    resolveAll()
   }
   finalize(skip)
  }
  returnStep=skip?step:3;step=4;render(true)
 }catch(e){note(e.message)}
}
const beginning=btn("Beginning",reset),end=btn("End",()=>finish(true)),roll=btn("Randomize the remainder",()=>finish(false));
$("back").before(beginning);$("next").before(end,roll);
$("back").onclick=()=>{step=step===4?returnStep:step-1;render(true)};
$("next").onclick=()=>{
 try{
  if(step===4)return reset();
  if(step===3)return finish(false);
  if(step===2)resolveAll();
  step++;render(true)
 }catch(e){note(e.message)}
};
async function load(){
 try{
  const sets=await Promise.all(["banks-1","banks-2","banks-3","banks-4","banks-5","feedback-3","chaos"].map(async name=>{
   const res=await fetch("data/"+name+".json");
   if(!res.ok)throw new Error("Could not load "+name);
   return res.json()
  }));
  const chaos=sets.pop();
   const extra=sets[sets.length-1];
   for(const name of ["Homebrew costs","Homebrew requirements"]){
    const entries=extra.find(b=>b.name===name)?.entries;
    if(entries?.length!==1000||new Set(entries.map(e=>e.v)).size!==1000)throw new Error("Incomplete "+name);
   }
  if(chaos.length!==10000||chaos.some((v,i)=>Number(v.slice(0,4))!==(i+1)%10000))throw new Error("Incomplete Chaos Effect list.");
  banks=consolidate(sets,chaos);
  byName=new Map(banks.map(b=>[b.name,b]));
  if(byName.size!==banks.length||banks.some(b=>!b.entries.length||new Set(b.entries.map(e=>e.v)).size!==b.entries.length))throw new Error("Parameter bank integrity check failed.");
  render()
 }catch(e){$("step-title").textContent="Unable to load Magic Flux";note(e.message+" Reload the page to try again.")}
}
load();
