"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const vm=require("node:vm");
const html=readFileSync(join(__dirname,"index.html"),"utf8");
const script=html.split("<script>")[1].split("</script>")[0];
new vm.Script(script);
const {mergeEntries,filtered,markdown,summarize,validDay,validateEntry,propose,readJournal,entryID,latestDates,studyDates,exampleSessions}=vm.runInNewContext(script.split("const key =")[0]+";({mergeEntries,filtered,markdown,summarize,validDay,validateEntry,propose,readJournal,entryID,latestDates,studyDates,exampleSessions})");

const entry=(id,day,subject,minutes,notes="note")=>({id,day,subject,minutes,notes});
const entries=[
  entry("a","2024-02-29","Math",15,"algebra"),
  entry("b","2024-02-29","Optics",35,"LIGHT"),
  entry("c","2024-03-01","Math",45),
  entry("d","2024-03-02","X",100)
];
test("date range is inclusive, keyword matches title or notes and does not reorder the source",()=>{
  const list=filtered(entries,"","2024-02-29","2024-03-01");
  const totals=summarize(list);
  assert.deepEqual(Array.from(list,e=>e.id),["c","a","b"]);
  assert.equal(totals.minutes,95);assert.equal(totals.days,2);
  assert.deepEqual(JSON.parse(JSON.stringify(totals.subjects)),[["Math",60],["Optics",35]]);
  assert.equal(filtered(entries,"light")[0].id,"b");
  assert.equal(filtered(entries,"Math","2024-03-01")[0].id,"c");
  assert.equal(entries[0].id,"a");
  assert.equal(filtered(entries,"","2025-01-01","2024-01-01").length,0);
});
test("restore validates all entries first and keeps local IDs",()=>{
  const before=JSON.stringify(entries);
  assert.throws(()=>mergeEntries(entries,[entries[0],{...entries[1],minutes:0}]));
  assert.equal(JSON.stringify(entries),before);
  const result=mergeEntries(entries,[{...entries[1],minutes:1000},entries[1]]);
  assert.equal(result.length,4);
  assert.equal(result[1].minutes,35);
});
test("rejects invalid dates and empty subjects",()=>{
  assert.ok(validDay("2024-02-29"));assert.ok(!validDay("2023-02-29"));
  assert.throws(()=>validateEntry({...entries[1],subject:" "}));
});
test("export cannot end the current fence using a note or inject another heading in a subject",()=>{
  const ticks=String.fromCharCode(96).repeat(6);
  const md=markdown([entry("id","2024-02-29","<b>\r\n![image](url)",30,ticks+"\n<tag>")]);
  assert.doesNotMatch(md.split("\n")[0],/[<>!\[\]]/);
  assert.equal(md.split("\n")[2],ticks+String.fromCharCode(96)+"text");
  assert.equal(md.trim().split("\n").at(-1).length,7);
  assert.equal(md.match(/^## /gm).length,1);
});
test("form controls cannot shadow the reset method used at startup",()=>{
  const form=html.split('<form id="form">')[1].split("</form>")[0];
  assert.doesNotMatch(form,/\b(?:id|name)=["'](?:reset|submit|requestSubmit)["']/);
});

test("restore reports additions, repeats and conflicts without mutating the journal",()=>{
  const items=[entries[0],entries[0],{...entries[1],minutes:50},entry("new","2026-03-01","Math",14)];
  const plan=propose(entries,items);
  assert.equal(plan.added.length,1);
  assert.equal(plan.conflicts.length,1);
  assert.equal(plan.conflicts[0].here.minutes,35);
  assert.equal(plan.conflicts[0].item.minutes,50);
  assert.equal(plan.repeated,1);assert.equal(plan.unchanged,1);
  assert.equal(entries.length,4);
  assert.equal(propose(mergeEntries(entries,items),items).added.length,0);
  assert.throws(()=>propose([],[entries[0],{...entries[0],notes:"other"}]),/same new ID/);
  const mixed=propose(entries,[entries[0],{...entries[0],notes:"other"}]);
  assert.equal(mixed.conflicts.length,1);assert.equal(mixed.unchanged,0);
  assert.equal(mixed.repeated,1);assert.equal(mixed.added.length,0);
});
test("blocked storage and previews are temporary, damaged journals stay protected",()=>{
  let reads=0;
  const read=()=>{reads++;return JSON.stringify(entries);};
  assert.equal(readJournal(read,true).mode,"temporary");
  assert.equal(reads,0);
  assert.equal(readJournal(()=>{throw Error("Access denied")},false).mode,"temporary");
  assert.equal(readJournal(()=>"invalid",false).mode,"protected");
  assert.equal(readJournal(()=>JSON.stringify([entries[0],{...entries[0],day:"2025-01-01"}]),false).mode,"protected");
  assert.equal(readJournal(()=>null,false).mode,"local");
  const loaded=readJournal(read,false);
  assert.equal(loaded.mode,"local");assert.equal(loaded.snapshot,JSON.stringify(entries));
  assert.equal(loaded.entries.length,entries.length);
});
test("entry IDs work when randomUUID is unavailable in a local tab",()=>{
  assert.equal(entryID({randomUUID:()=>"test-id"}),"test-id");
  assert.equal(entryID({getRandomValues:b=>b.fill(7)}),"07".repeat(16));
});

const fixture=file=>JSON.parse(readFileSync(join(__dirname,"examples",file+".json"),"utf8"));
const plain=value=>JSON.parse(JSON.stringify(value));

test("the sample takes only the latest matching date, dropping notes and journal identifiers",()=>{
  const local=exampleSessions(), raw=JSON.stringify(local);
  assert.deepEqual(plain(local),fixture("sessions"));
  assert.deepEqual(plain(studyDates(local)),fixture("study-dates"));
  assert.deepEqual(plain(studyDates(local,true)),fixture("named"));
  assert.ok(!/Optics|minutes|notes|example-/.test(JSON.stringify(studyDates(local))));
  assert.ok(!/light path|example-|minutes|notes/.test(JSON.stringify(studyDates(local,true))));
  const matches=filtered(local,"Optics","","2028-02-25");
  assert.equal(studyDates(matches).topics[0].studied,"2028-02-24");
  assert.equal(studyDates(local).topics[0].studied,"2028-02-27");
  assert.equal(raw,JSON.stringify(local));
});

test("handoffs normalize NFC names, preserve case and use a stable order independent of entry order",()=>{
  const list=[
    entry("1","2028-02-27","cafe\u0301",30),
    entry("2","2028-02-29","café",15),
    entry("3","2028-02-29","Café",25),
  ];
  assert.deepEqual(plain(latestDates(list)),[
    {topic:"Café",studied:"2028-02-29"},{topic:"café",studied:"2028-02-29"}
  ]);
  assert.deepEqual(plain(studyDates(list,true)),plain(studyDates([...list].reverse(),true)));
  assert.throws(()=>studyDates([entry("secret","2028-03-01","hidden\u202e",20)],true));
  assert.equal(studyDates([entry("secret","2028-03-01","hidden\u202e",20)]).topics[0].topic,"Topic 01");
});

test("guard calendar limits without changing the full journal",()=>{
  const list=Array.from({length:25},(_,k)=>entry("e"+k,"2028-02-29","Topic "+k,2));
  assert.throws(()=>studyDates(list));
  assert.equal(studyDates(list.slice(1)).topics.length,24);
  assert.throws(()=>studyDates([]));
  const first=entry("a","2028-01-01","A",5);
  const last=day=>entry("b",new Date(Date.parse(first.day)+day*86400000).toISOString().slice(0,10),"B",5);
  assert.equal(studyDates([first,last(358)]).topics.length,2);
  assert.throws(()=>studyDates([first,last(359)]));
  assert.throws(()=>studyDates([entry("x","0000-01-01","C",2)]));
  assert.throws(()=>studyDates([entry("x","9999-12-23","D",1)]));
  assert.equal(list.length,25);
});

test("300 filtered selections agree with an independent scan of every topic",()=>{
  let seed=901;
  const pick=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>4)%n;
  for(let i=0;i<300;i++){
    const log=Array.from({length:35+pick(60)},(_,k)=>entry("E"+k,"2028-02-"+String(1+pick(29)).padStart(2,"0"),
      "T"+pick(14),1+pick(180),pick(3)?"draft":"complete"));
    const chosen=filtered(log,"draft","2028-02-09","2028-02-26");
    const grouped=latestDates(chosen);
    assert.equal(grouped.length,new Set(chosen.map(item=>item.subject)).size);
    for (const {topic,studied} of grouped)
      assert.equal(studied,chosen.filter(x=>x.subject===topic).map(x=>x.day).sort().at(-1));
    if(chosen.length)assert.ok(!/draft|complete/.test(JSON.stringify(studyDates(chosen,true))));
  }
});
