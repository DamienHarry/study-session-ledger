"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const vm=require("node:vm");
const html=readFileSync(join(__dirname,"index.html"),"utf8");
const script=html.split("<script>")[1].split("</script>")[0];
new vm.Script(script);
const {mergeEntries,filtered,markdown,summarize,validDay,validateEntry,propose,readJournal,entryID}=vm.runInNewContext(script.split("const key =")[0]+";({mergeEntries,filtered,markdown,summarize,validDay,validateEntry,propose,readJournal,entryID})");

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
