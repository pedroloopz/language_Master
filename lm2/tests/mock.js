window.__speaks=[]; window.__clips=[];
const V=[{name:"Google 日本語",lang:"ja-JP"},{name:"Google Deutsch",lang:"de-DE"}];
Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>V,speak:u=>{ window.__speaks.push({t:u.text,lang:u.lang,rate:u.rate,voice:u.voice&&u.voice.name}); setTimeout(()=>u.onend&&u.onend(),30); },cancel:()=>{},onvoiceschanged:null}});
Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:function(t){ this.text=t; }});
const P=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ window.__clips.push(this.src.split('/').slice(-2).join('/')); const r=P.call(this); return r; };
window.SpeechRecognition=window.webkitSpeechRecognition=function(){ this.start=()=>window.__fala?window.__fala(this):setTimeout(()=>{ this.onresult&&this.onresult({results:[[{transcript:"x"}]]}); this.onend&&this.onend(); },60); this.stop=this.abort=()=>{}; }; // microfone simulado: sem ele, o bloco de fala espera para sempre
