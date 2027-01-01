// SES: dosyalar public/audio/ içinde, /audio/... adresinden sunulur. Menüden dosya seçmek de mümkün. Eksik dosya sessiz geçilir.
// GitHub: dosyalar public/audio/ içinde. Başka depodan çekmek için tam raw adresini yaz.
const AUDIO_BASE='public/audio/';
const AUDIO={idle:AUDIO_BASE+'engine-idle.mp3',accel:AUDIO_BASE+'engine-acceleration.mp3',decel:AUDIO_BASE+'engine-deceleration.mp3',roll:AUDIO_BASE+'tire-roll.mp3',skid:AUDIO_BASE+'tire-skid.mp3',horn:AUDIO_BASE+'horn.mp3',crash:AUDIO_BASE+'collision.mp3',exhaust:AUDIO_BASE+'exhaust.mp3',nos:AUDIO_BASE+'nos.mp3'};
const names={idle:'Rölanti',accel:'Hızlanma',decel:'Yavaşlama',roll:'Lastik',skid:'Patinaj',horn:'Korna',crash:'Çarpma',exhaust:'Egzoz',nos:'NOS'},buf={},snd={},files={},live={},busy={};
const LOOPS=['idle','accel','decel','roll','skid','exhaust','nos'],BUS={idle:'motor',accel:'motor',decel:'motor',roll:'tire',skid:'tire',horn:'fx',crash:'fx',exhaust:'motor',nos:'fx'};
const vols={master:.8,motor:.8,tire:.7,fx:.9},bus={};
for(const k in names){const l=document.createElement('label');l.textContent=names[k]+' ';const i=document.createElement('input');i.type='file';i.accept='audio/*';i.onchange=()=>{files[k]=i.files[0];delete buf[k];if(snd[k]){snd[k].s.stop();delete snd[k]}};l.append(i);$('snd').append(l)}
for(const[k,t]of Object.entries({master:'Genel',motor:'Motor',tire:'Lastik',fx:'Efektler'})){const l=document.createElement('label');l.textContent=t+' ';const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=vols[k];i.oninput=()=>{vols[k]=+i.value;if(bus[k])bus[k].gain.setTargetAtTime(vols[k],audio.currentTime,.03)};l.append(i);$('vol').append(l)}
function initAudio(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio=new A();
 for(const k in vols){bus[k]=audio.createGain();bus[k].gain.value=vols[k];bus[k].connect(k=='master'?audio.destination:bus.master)}}
// MP3 baş/son sessizliği döngüde boşluk yapmasın: dosya değişmez, yalnızca döngü noktaları ayarlanır
function loopPoints(b){const d=b.getChannelData(0);let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<.002)a++;while(z>a&&Math.abs(d[z])<.002)z--;return[a/b.sampleRate,(z+1)/b.sampleRate]}
async function load(k){if(busy[k]||!(files[k]||AUDIO[k]))return;busy[k]=true;
 try{if(!buf[k]){let d;if(files[k])d=await files[k].arrayBuffer();else{const r=await fetch(AUDIO[k]);if(!r.ok)throw Error(r.status);d=await r.arrayBuffer()}buf[k]=await audio.decodeAudioData(d)}
  if(LOOPS.includes(k)&&!snd[k]){const s=audio.createBufferSource(),g=audio.createGain(),[a,z]=loopPoints(buf[k]);s.buffer=buf[k];s.loop=true;s.loopStart=a;s.loopEnd=z;g.gain.value=0;s.connect(g).connect(bus[BUS[k]]);s.start(0,a);snd[k]={s,g}}
 }catch(e){console.warn('Ses yüklenemedi:',k,AUDIO[k],e.message)}finally{busy[k]=false}}
// ilk "Yola çık" tıklamasında çağrılır (tarayıcı otomatik oynatma kısıtı)
function sound(){try{if(!audio)initAudio();if(!audio)return;audio.resume().catch(()=>{});for(const k in names)load(k)}catch(e){console.warn(e)}}
// tek seferlik sesler: çalarken yeniden başlatılmaz (restart=true ise öncekini keser)
function shot(k,level=1,restart=false){if(!buf[k])return;if(live[k]){if(!restart)return;live[k].stop()}
 const s=audio.createBufferSource(),g=audio.createGain();s.buffer=buf[k];g.gain.value=level;s.connect(g).connect(bus[BUS[k]]);s.onended=()=>{if(live[k]===s)delete live[k]};live[k]=s;s.start()}
function mix(gas,brk){const v=Math.abs(p.v),sp=Math.min(1,v/VMAX),t=audio.currentTime;
 const thr=(gas&&p.v>-.2)||(brk&&p.v<-.05)?1:0,move=cl((v-.3)/2.5,0,1),dec=thr?0:move;
 // rölanti, çalamayan motor seslerinin yerini doldurur
 const idle=Math.max(0,1-(snd.accel?thr:0)-(snd.decel?dec:0));
 const vol={idle:idle*.6,accel:thr*(.55+.35*sp),decel:dec*(.3+.35*sp),roll:v>.3?.7*sp:0,skid:p.slip&&(v>.8||thr)?.6:0,exhaust:.12+thr*(.3+.3*sp),nos:p.nos?.8:0};
 const rate={idle:1+sp*.25,accel:.8+sp*.65,decel:.75+sp*.55,roll:.8+sp*.4,skid:1,exhaust:.85+sp*.5,nos:1};
 for(const k in snd){const g=run?vol[k]:0,tau=k=='skid'?(g?.04:.15):.12;
  snd[k].g.gain.setTargetAtTime(g,t,tau);snd[k].s.playbackRate.setTargetAtTime(rate[k],t,.15)}}
// sekme gizlenince sesi durdur, dönünce devam et
document.addEventListener('visibilitychange',()=>{if(audio)(document.hidden?audio.suspend():audio.resume()).catch(()=>{})});
