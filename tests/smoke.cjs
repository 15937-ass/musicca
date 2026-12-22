const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
class El{constructor(tag=''){this.tag=tag;this.children=[];this.attrs={};this.value='';this.checked=true;this.clientWidth=1400;this.scrollLeft=0;this.files=[];this.textContent='';this.listeners={}}setAttribute(k,v){this.attrs[k]=v}replaceChildren(...a){this.children=a}append(...a){this.children.push(...a)}appendChild(a){this.children.push(a);return a}add(a){this.append(a)}addEventListener(k,v){this.listeners[k]=v}pause(){}removeAttribute(k){delete this.attrs[k]}getBoundingClientRect(){return {left:0}}}
const els={},doc={getElementById(id){return els[id]??(els[id]=new El(id))},createElementNS(ns,t){return new El(t)},createElement(t){return new El(t)},createTextNode(t){return t}};
const api=new Function('document','Option','cancelAnimationFrame',js+'\nreturn {song,demo,validate,setData,render,getData:()=>data};')(doc,class Option{constructor(text,value){this.text=text;this.value=value}},()=>{});
assert.equal(api.song.length,88);assert.equal(api.song.phrases.length,14);
assert.ok(api.song.chords.every((c,i,a)=>Math.abs(c.start+c.duration-(a[i+1]?.start??api.song.length))<1e-8));
assert.ok(api.song.phrases.every(p=>p.contour.every(n=>n>=p.low&&n<=p.high)));
assert.equal(els.chart.children.filter(e=>e.tag==='polyline').length,14);
api.setData(api.demo);
assert.equal(els.chart.children.filter(e=>e.tag==='g'&&e.children.some(x=>x.tag==='rect')).length,api.demo.notes.length);
els.lyricText.value='测试歌词';els.applyLyric.onclick();assert.equal(api.getData().phrases[0].text,'测试歌词');
assert.throws(()=>api.validate({...api.demo,length:0}));
els.zoom.value='30';els.zoom.oninput();assert.ok(Number(els.chart.attrs.width)>=640);
console.log('8 smoke checks passed (mock DOM; not browser/audio/XML integration tests).');
