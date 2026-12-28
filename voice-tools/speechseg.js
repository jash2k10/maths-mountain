/* ---------- recorded voice: split any sentence into recorded pieces ----------
   English: symbols become words, numbers become number clips, the text between them is cut into phrase
   clips at sentence ends and around children's names. Korean: the whole phrase if recorded, else word by word.
   '_' is a short pause, '.' a sentence pause. Written for Safari 16 (no ?. or ??). */
var SP_SMALL=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
var SP_TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function spUnder100(n){return n<20?SP_SMALL[n]:SP_TENS[Math.floor(n/10)]+(n%10?'-'+SP_SMALL[n%10]:'')}
function spPlural(w){return /x$/.test(w)?w+'es':/y$/.test(w)?w.slice(0,-1)+'ies':w+'s'}
function spInt(n,out){
 if(n>=1000000){spInt(Math.floor(n/1000000),out);var r=n%1000000;out.push(r&&r<100?'w:million and':'w:million');if(r)spInt(r,out);return}
 if(n>=1000){spInt(Math.floor(n/1000),out);var r2=n%1000;out.push(r2&&r2<100?'w:thousand and':'w:thousand');if(r2)spInt(r2,out);return}
 if(n>=100){var h=Math.floor(n/100),r3=n%100;out.push(r3?'h:'+h+'a':'h:'+h);if(r3)out.push('n:'+r3);return}
 out.push('n:'+n)}
/* number -> clip keys; plural=true for "2s" (twos) */
function spNum(s,plural,out){var n=+s;if(plural&&n<=100&&n===Math.floor(n)){out.push('s:'+n);return}
 var ip=Math.floor(n),dp=s.indexOf('.')>=0?s.split('.')[1]:'';spInt(ip,out);
 if(dp){out.push('w:point');for(var i=0;i<dp.length;i++)out.push('n:'+dp[i])}}
var SP_FR={'1/2':'one half','1/4':'one quarter','3/4':'three quarters','1/3':'one third','2/3':'two thirds'};
var SP_UNIT={cm:'centimetres',mm:'millimetres',km:'kilometres',kg:'kilograms',ml:'millilitres',g:'grams',m:'metres',l:'litres'};
function spPrep(t){t=String(t).replace(/<\/?[a-z][^>]*>/gi,' ').replace(/&nbsp;/g,' ').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
 t=t.replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/< or >/g,'the less than or greater than sign');
 t=t.replace(/£(\d+)\.(\d\d)/g,function(_,a,b){return a+(a==='1'?' pound':' pounds')+(b!=='00'?' '+(+b):'')}).replace(/£(\d+)/g,function(_,a){return a+(a==='1'?' pound':' pounds')});
 t=t.replace(/(\d)p\b/g,'$1 p').replace(/\b(\d{1,2}):(\d\d)\b/g,function(_,h,m){return h+(m==='00'?" o'clock":' '+(+m<10?'oh '+(+m):+m))});
 t=t.replace(/\b(\d+)\/(\d+)\b/g,function(f,a,b){return SP_FR[f]||(a+' over '+b)});
 t=t.replace(/°C/g,' degrees').replace(/²/g,' squared').replace(/°/g,' degrees').replace(/%/g,' percent').replace(/(^|[\s(])[−-](?=\d)/g,'$1minus ');
 t=t.replace(/\s*−\s*/g,' take away ').replace(/\s*×\s*/g,' times ').replace(/\s*÷\s*/g,' divided by ').replace(/\s*\+\s*/g,' plus ').replace(/\s*=\s*/g,' equals ');
 t=t.replace(/□/g,' what ').replace(/\s<\s/g,' is less than ').replace(/\s>\s/g,' is greater than ').replace(/→/g,' to ').replace(/·/g,', ').replace(/…/g,'.').replace(/[–—]/g,', ');
 t=t.replace(/(\d) r (\d)/g,'$1 remainder $2').replace(/(\d)\s?(cm|mm|km|kg|ml|g|m|l)\b/g,function(_,d,u){return d+' '+SP_UNIT[u]});
 t=t.replace(/[“”"()]/g,' ').replace(/\s+/g,' ').trim();return t}
function spChunk(c){c=c.replace(/^[\s,;:]+|[\s,;:]+$/g,'').replace(/\s+/g,' ');return /[A-Za-z]/.test(c)?c:''}
var SP_NAMES=null;function spSetNames(list){SP_NAMES=new RegExp('\\b('+list.join('|')+')\\b','g')}
function spPhrases(txt,out){var s=txt.replace(/([.?!])\s+/g,'$1\u0001');if(SP_NAMES)s=s.replace(SP_NAMES,'\u0001$1\u0001');
 s.split('\u0001').forEach(function(raw){var c=spChunk(raw);if(/^\s*[.?!]/.test(raw))out.push('.');else if(/^\s*[,;:]/.test(raw))out.push('_');if(c)out.push('p:'+c);if(/[,;:]\s*$/.test(raw))out.push('_')})}
/* English sentence -> clip keys */
function spEN(text){var t=spPrep(text),out=[],re=/(\d+(?:\.\d+)?)(s\b)?/g,last=0,m;
 while((m=re.exec(t))){spPhrases(t.slice(last,m.index),out);spNum(m[1],!!m[2],out);last=re.lastIndex}
 spPhrases(t.slice(last),out);
 var r=[];out.forEach(function(k){var m=k==='_'||k==='.';if(m&&(!r.length||r[r.length-1]==='_'||r[r.length-1]==='.')){if(k==='.'&&r.length)r[r.length-1]='.';return}r.push(k)});
 while(r.length&&(r[r.length-1]==='_'||r[r.length-1]==='.'))r.pop();return r}
/* Korean phrase -> clip keys */
function spKO(text,has){var t=String(text).replace(/[“”"]/g,'').trim(),w=t.replace(/[.,!?~·]+$/,'');
 if(has&&has('k:'+w))return['k:'+w];var out=[];
 t.split(/\s+/).forEach(function(x){var c=x.replace(/[.,!?~·]+$/,'');if(c&&/[가-힣]/.test(c))out.push('k:'+c);else if(c&&/\d/.test(c))spNum(c,false,out);if(/[.,!?~·]$/.test(x))out.push('_')});
 if(out[out.length-1]==='_')out.pop();return out}
/* text to record for a key */
function spText(k){var b=k.slice(2);if(k[0]==='n')return spUnder100(+b);if(k[0]==='s')return spPlural(spUnder100(+b));
 if(k[0]==='h'){var a=b.slice(-1)==='a';return SP_SMALL[parseInt(b,10)]+' hundred'+(a?' and':'')}return b}
/* file name for a key: FNV-1a hash, so the game and the recorder agree without a big table */
var SP_NEW={'k:참 잘했어요':1,'k:딩동댕! 맞았어요':1,'k:정답이에요':1,'k:정말 멋져요':1,'k:바로 그거예요':1}; /* recorded again after they were published, so they need new names */
function spFile(k){var h=0x811c9dc5;k=(k[0]==='k'?SP_NEW[k]?'v4|':'v3|':'v1|')+k;for(var i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return('0000000'+h.toString(16)).slice(-8)}
if(typeof module!=='undefined')module.exports={spSetNames:spSetNames,spEN:spEN,spKO:spKO,spText:spText,spPrep:spPrep,spFile:spFile};
