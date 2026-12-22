const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const js=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
class El{constructor(tag=''){this.tag=tag;this.children=[];this.attrs={};this.style={};this.value='';this.checked=true;this.clientWidth=1400;this.scrollLeft=0;this.files=[];this.textContent='';this.listeners={}}setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}replaceChildren(...a){this.children=a}append(...a){this.children.push(...a)}appendChild(a){this.children.push(a);return a}add(a){this.append(a)}addEventListener(k,v){this.listeners[k]=v}pause(){}removeAttribute(k){delete this.attrs[k]}getBoundingClientRect(){return {left:0}}}
const els={},doc={getElementById(id){return els[id]??(els[id]=new El(id))},createElementNS(ns,t){return new El(t)},createElement(t){return new El(t)},createTextNode(t){return t}};
const api=new Function('document','Option','cancelAnimationFrame','TextDecoder',js+'\nreturn {song,demo,validate,setData,render,parseMidi,midiData,inferChords,beatToSec,secToBeat,measureStarts,getData:()=>data,selectNote:i=>selectedNote=i};')(doc,class Option{constructor(text,value){this.text=text;this.value=value}},()=>{},TextDecoder);

function audit(buffer,filename,trackId){
 const p=api.parseMidi(buffer,filename);
 const chosen=p.tracks.find(t=>t.id===trackId)||p.tracks.find(t=>/主旋律|main melody|lead vocal/i.test(t.title))||p.tracks.find(t=>/melody|vocal|lead|旋律|人声/i.test(t.title))||p.tracks[0];
 if(trackId&&!p.tracks.some(t=>t.id===trackId))throw Error("Unknown track ID "+trackId);
 const d=api.midiData(p,chosen.id,true);api.validate(d);api.setData(d);
 const rendered=els.chart.children.filter(e=>e.attrs['data-note']!=null);
 assert.equal(rendered.length,d.notes.length);
 const zoom=Number(els.zoom.value);
 for(const [i,e] of rendered.entries()){
  const n=d.notes[i],rect=e.children[0];
  assert.ok(Math.abs(Number(rect.attrs.width)-n.duration*zoom)<1e-7);
  assert.ok(Math.abs(Number(rect.attrs.x)-(62+n.start*zoom))<1e-7);
 }
 for(const n of d.notes){assert.ok(n.duration>0);assert.ok(Math.abs(api.secToBeat(api.beatToSec(n.start))-n.start)<1e-7)}
 const dur=d.notes.map(n=>n.duration),pitches=d.notes.map(n=>n.pitch);
 const hist={};for(const n of d.notes){const ticks=Math.round(n.duration*p.ppq);hist[ticks]=(hist[ticks]||0)+1}
 let end=0,rests=0;for(const n of d.notes){if(n.start>end+1e-8)rests++;end=Math.max(end,n.start+n.duration)}
 const actualSeconds=api.beatToSec(d.length);
 return {sha256:crypto.createHash('sha256').update(Buffer.from(buffer)).digest('hex'),filename,format:p.format,ppq:p.ppq,declaredTracks:p.declaredTrackCount,totalNoteOns:p.noteOnCount,drumNoteOns:p.drumOnCount,seconds:actualSeconds,tempoEvents:p.tempoMap.length,tempoRange:[Math.min(...p.tempoMap.map(t=>t.bpm)),Math.max(...p.tempoMap.map(t=>t.bpm))],trackList:p.tracks.map(t=>({id:t.id,title:t.title,notes:t.notes.length})),selectedTrack:chosen.id,selectedName:chosen.title,melodyNotes:d.notes.length,pitchRange:[Math.min(...pitches),Math.max(...pitches)],durationRangeBeats:[Math.min(...dur),Math.max(...dur)],durationHistogramTicks:hist,restIntervalsBeforeNotes:rests,lyricNotes:d.notes.filter(n=>n.lyric).length,chordCoverage:d.chords.reduce((sum,c)=>sum+c.duration,0)/d.length,estimatedChords:d.chords.length,renderedNotes:rendered.length,checks:"All note positions and widths match parsed note events; beat-to-seconds round-trip passes",referenceComparison:{expectedSource:"https://www.midishow.com/midi/26042.html",published:{format:1,tracks:19,notes:7691,melodyNotes:406,seconds:304},trackCountMatches:p.declaredTrackCount===19,formatMatches:p.format===1,totalNoteOnsMatch:p.noteOnCount===7691,selectedCountMatches:d.notes.length===406,durationWithin2s:Math.abs(actualSeconds-304)<=2,note:"Metadata agreement is a sanity check, not proof of recording fidelity or file identity."}}
}
if(require.main===module){if(!process.argv[2]){console.error('Usage: node tests/audit-midi.cjs path/to/song.mid [trackID]');process.exitCode=2}else{const f=fs.readFileSync(process.argv[2]);console.log(JSON.stringify(audit(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength),path.basename(process.argv[2]),process.argv[3]),null,2))}}
module.exports={audit};
