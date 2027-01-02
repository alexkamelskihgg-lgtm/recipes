// Explicit total time is authoritative; otherwise estimate from timed steps and untimed preparation.
// A missing duration stays unknown. Ranges use their upper end, "с каждой стороны" doubles time.
export function estimateTime(r){
 const exact=Number(r.timeMinutes);
 if(Number.isFinite(exact)&&exact>0)return {minutes:exact,estimated:false};
 let total=0,found=false;
 for(const s of r.steps||[]){
  let step=0;
  for(const m of String(s).matchAll(/(\d+(?:[.,]\d+)?)(?:\s*[–—-]\s*(\d+(?:[.,]\d+)?))?\s*(секунд\p{L}*|минут\p{L}*|час(?:а|ов)?)(?!\p{L})/giu)){
   let n=Number((m[2]||m[1]).replace(',','.')); const u=m[3].toLowerCase();
   if(u.startsWith('сек'))n/=60; if(u.startsWith('час'))n*=60;
   if(/с каждой стороны|с обеих сторон|на каждую сторону/i.test(s))n*=2;
   step+=n; found=true;
  }
  total+=step||3;
 }
 return found?{minutes:Math.max(5,Math.ceil(total/5)*5),estimated:true}:null;
}
export function timeLabel(t){
 if(!t)return 'Время не указано';
 const h=Math.floor(t.minutes/60),m=t.minutes%60;
 return (t.estimated?'≈ ':'')+(h?h+' ч'+(m?' ':''):'')+(m?m+' мин':'');
}
