const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
class El{constructor(tag=''){this.tag=tag;this.children=[];this.attrs={};this.style={};this.value='';this.checked=true;this.clientWidth=1400;this.scrollLeft=0;this.files=[];this.textContent='';this.listeners={}}setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}replaceChildren(...a){this.children=a}append(...a){this.children.push(...a)}appendChild(a){this.children.push(a);return a}add(a){this.append(a)}addEventListener(k,v){this.listeners[k]=v}pause(){}removeAttribute(k){delete this.attrs[k]}getBoundingClientRect(){return {left:0,top:0}}}
const els={},doc={getElementById(id){return els[id]??(els[id]=new El(id))},createElementNS(ns,t){return new El(t)},createElement(t){return new El(t)},createTextNode(t){return t}};
const api=new Function('document','Option','cancelAnimationFrame','TextDecoder',js+'\nreturn {song,demo,validate,setData,render,parseMidi,midiData,inferChords,beatToSec,secToBeat,measureStarts,parseLrc,planBatch,encodeMidi,tonicFromKey,degreeOf,noteDiff,setNoteTone,toneRows,alignLyricNotes,validateLyricTokens,lyricRanges,rangeNotes,applyAlignment,resolveSungLyric,transformNote,replaceChordRange,commitEdit,restoreHistory,blank,setMode,showNote,getData:()=>data,selectNote:i=>selectedNote=i};')(doc,class Option{constructor(text,value){this.text=text;this.value=value}},()=>{},TextDecoder);
const vlq=n=>{let a=[n&127];while(n>>=7)a.unshift((n&127)|128);return a};
const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],ascii=s=>Array.from(s,c=>c.charCodeAt(0));
const tr=events=>{let bytes=events.flatMap(([d,...a])=>[...vlq(d),...a]);return [...ascii('MTrk'),...u32(bytes.length),...bytes]};
const eof=[0,255,47,0];
const t0=tr([[0,255,81,3,7,161,32],[0,255,88,4,3,2,24,8],[960,255,81,3,15,66,64],eof]);
const t1=tr([[0,255,3,6,...ascii('Melody')],[0,255,5,1,65],[0,144,64,90],[120,128,64,0],[120,144,67,90],[240,67,0],[240,144,69,90],[720,128,69,0],eof]);
const t2=tr([[0,145,48,80],[0,52,80],[0,55,80],[1440,129,48,0],[0,52,0],[0,55,0],eof]);
const bytes=Uint8Array.from([...ascii('MThd'),...u32(6),0,1,0,3,1,224,...t0,...t1,...t2]);
let passed=0;const eq=(a,b)=>{assert.equal(a,b);passed++},ok=a=>{assert.ok(a);passed++};
eq(api.song.length,88);eq(api.song.notes.length,0);eq(els.chart.children.filter(e=>e.tag==='polyline').length,14);
api.setData(api.demo);
const notes=els.chart.children.filter(e=>e.attrs['data-note']!=null);
eq(notes.length,api.demo.notes.length);
const widths=notes.map(e=>+e.children[0].attrs.width);
eq(widths[3]/widths[0],3);
ok(api.demo.notes[3].start+api.demo.notes[3].duration<api.demo.notes[4].start);
api.selectNote(0);api.showNote();doc.getElementById('noteStart').value='0';doc.getElementById('noteDuration').value='.375';els.applyNote.onclick();eq(api.getData().notes[0].duration,.375);
els.lyricMode.value='note';els.lyricText.value='新';els.applyLyric.onclick();eq(api.getData().notes[0].lyric,'新');
const p=api.parseMidi(bytes.buffer,'test.mid');
eq(p.ppq,480);eq(p.tracks.length,2);eq(p.length,3);eq(p.tempoMap.length,2);eq(p.meters[0].numerator,3);
const d=api.midiData(p,'1:0',true);
eq(d.notes.map(n=>n.duration).join(','),'0.25,0.5,1.5');
eq(d.notes.map(n=>n.start).join(','),'0,0.5,1.5');
eq(d.notes[0].lyric,'A');eq(d.chords[0].name,'C');eq(d.chords[0].duration,3);ok(d.chords[0].estimated);
api.setData(d);eq(api.beatToSec(3),2);eq(api.secToBeat(1.5),2.5);eq(api.measureStarts(d).join(','),'0');
assert.throws(()=>api.parseMidi(bytes.slice(0,-1).buffer));passed++;
assert.throws(()=>api.validate({...d,tempoMap:[{beat:0,bpm:0}]}));passed++;
eq(p.format,1);eq(p.declaredTrackCount,3);eq(p.noteOnCount,6);eq(p.drumOnCount,0);
const lyric=api.parseLrc("[00:00.00]甲\n[00:00.50][00:01.50]乙");eq(lyric.length,3);eq(lyric[1].start,1);eq(lyric[2].start,2.5);eq(lyric[2].duration,.5);assert.throws(()=>api.validate({...d,lyricsTrack:[{start:2,duration:3,text:"x"}]}));passed++;

api.setData(api.demo);
const n={start:1,duration:.5,pitch:64,lyric:"字"};
eq(api.transformNote(n,.5,2,"move",.25,16).start,1.5);
eq(api.transformNote(n,.5,2,"move",.25,16).pitch,66);
eq(api.transformNote(n,.75,0,"resize",.25,16).duration,1.25);
eq(api.transformNote(n,100,0,"move",.25,16).start,15.5);
eq(api.transformNote(n,0,100,"move",.25,16).pitch,127);
eq(api.transformNote({...n,start:1.125},0,1,"move",.25,16).start,1.125);
const c=api.replaceChordRange([{start:0,duration:4,name:"C"}],1,2,"Am");
eq(JSON.stringify(c.map(x=>[x.start,x.duration,x.name])),JSON.stringify([[0,1,"C"],[1,2,"Am"],[3,1,"C"]]));
eq(api.replaceChordRange(c,1,2,null).length,2);
let next=JSON.parse(JSON.stringify(api.getData()));next.notes[0].pitch=65;api.commitEdit(next,"test",0);eq(api.getData().notes[0].pitch,65);
els.undo.onclick();eq(api.getData().notes[0].pitch,64);els.redo.onclick();eq(api.getData().notes[0].pitch,65);
els.deleteNote.onclick(); // after redo selection reset, no deletion
eq(api.getData().notes.length,api.demo.notes.length);
api.selectNote(0);api.showNote();els.deleteNote.onclick();eq(api.getData().notes.length,api.demo.notes.length-1);
els.undo.onclick();eq(api.getData().notes.length,api.demo.notes.length);
api.setData(api.blank);eq(api.getData().notes.length,0);els.addBar.onclick();eq(api.getData().length,20);
api.setData(api.song);assert.throws(()=>api.commitEdit({...api.song},"test"));passed++;


api.setData(api.demo);
const rr=api.lyricRanges(api.getData())[0],nn=api.rangeNotes(api.getData(),rr);
eq(nn.length,4);
eq(api.alignLyricNotes(nn,"山间云起").tokens.join(""),"山间云起");
const mel=api.alignLyricNotes(nn,"山云");eq(mel.tokens.filter(x=>x==="~").length,2);ok(api.validateLyricTokens(mel.tokens,"山云"));
eq(api.alignLyricNotes(nn,"一二三四五").kind,"too-few-notes");
ok(!api.validateLyricTokens(["~","甲"],"甲"));
ok(!api.validateLyricTokens(["乙","甲"],"甲乙"));
const aligned=api.applyAlignment(api.getData(),rr,mel.tokens,true,"山云");
eq(aligned.notes[0].lyricStatus,"confirmed");eq(aligned.notes.filter(n=>n.lyric==="~").length,2);
ok(api.resolveSungLyric(aligned.notes.find(n=>n.lyric==="~"),aligned.notes));
eq(api.getData().notes[0].lyric,"山");


api.setData(api.demo);
eq(api.tonicFromKey("E major"),4);eq(api.tonicFromKey("B♭"),10);eq(api.degreeOf(64,4),"1");eq(api.degreeOf(68,4),"3");
const v0=api.getData(),v1=JSON.parse(JSON.stringify(v0));v1.notes[0].pitch++;
eq(api.noteDiff(v0,v1).common,v0.notes.length-1);eq(api.noteDiff(v0,v1).removed,1);eq(api.noteDiff(v0,v1).added,1);
const tone=api.setNoteTone(v0,0,"yue",1);eq(tone.notes[0].tone.yue,1);ok(!v0.notes[0].tone);eq(api.setNoteTone(tone,0,"yue",0).notes[0].tone.yue,undefined);
assert.throws(()=>api.setNoteTone(v0,0,"yue",7));passed++;
const trr=api.toneRows([{id:0,pitch:60,lyric:"山",tone:{yue:1}},{id:1,pitch:64,lyric:"~"},{id:2,pitch:62,lyric:"水"}],"yue");eq(trr[0].melismaDelta,4);eq(trr[0].nextDelta,2);
const exported=api.encodeMidi(api.demo),round=api.parseMidi(exported.buffer,"round.mid");eq(round.format,1);eq(round.ppq,960);eq(round.declaredTrackCount,3);eq(round.tracks.length,2);
const melody=round.tracks.find(x=>x.title.includes("Melody"));eq(melody.notes.length,api.demo.notes.length);
for(let i=0;i<melody.notes.length;i++){eq(melody.notes[i].pitch,api.demo.notes[i].pitch);eq(melody.notes[i].start,api.demo.notes[i].start);eq(melody.notes[i].duration,api.demo.notes[i].duration)}
const back=api.midiData(round,melody.id,false);eq(back.notes[0].lyric,"山");eq(back.notes[15].lyric,"声");ok(Math.abs(round.tempoMap[0].bpm-api.demo.bpm)<.001);
assert.throws(()=>api.encodeMidi(api.song));passed++;
const roundVar=api.parseMidi(api.encodeMidi(d).buffer,"variable.mid");eq(roundVar.meters[0].numerator,3);eq(roundVar.tempoMap[1].beat,2);eq(roundVar.tempoMap[1].bpm,60);


const cand=JSON.parse(JSON.stringify(api.demo));cand.phrases=[];cand.notes=cand.notes.map((n,i)=>({...n,start:n.start+(i>=8?3:0)}));cand.length+=3;const ranges=api.lyricRanges(cand);ok(ranges.length>1);const cn=api.rangeNotes(cand,ranges[0]);const updated=api.applyAlignment(cand,ranges[0],cn.map(()=>"甲"),false,"测试");eq(api.lyricRanges(updated).length,ranges.length);
const overlap=JSON.parse(JSON.stringify(api.demo));overlap.notes.push({...overlap.notes[0]});assert.throws(()=>api.encodeMidi(overlap));passed++;


api.setData(api.demo);const bg=api.lyricRanges(api.getData()).map(r=>api.rangeNotes(api.getData(),r));const plan=api.planBatch("山".repeat(7)+"\n"+"水".repeat(9),bg);eq(plan.words,16);eq(plan.rows.length,4);eq(plan.rows.map(r=>r.text).join(""),"山".repeat(7)+"水".repeat(9));eq(plan.rows[1].text,"山山山水");ok(plan.rows.every((r,i)=>r.tokens.length===bg[i].length));assert.throws(()=>api.planBatch("山".repeat(17),bg));passed++;assert.throws(()=>api.planBatch("山",bg));passed++;

console.log(passed+' checks passed: mock DOM, exact MIDI timing, meter, tempo, lyrics, chord inference, invalid input.');