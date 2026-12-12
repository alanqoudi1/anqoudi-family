// Builds the family table (CSV) that the Google Sheet imports with IMPORTDATA.
// Rows follow the tree: each person, then their children, generation by generation.
(function(){
  function makeCSV(arr){
    arr=arr.filter(p=>p.i!=='I900').map(p=>p.f==='I900'?Object.assign({},p,{f:null}):p);
    const m={};
    arr.forEach(p=>{m[p.i]=Object.assign({},p,{k:[]})});
    arr.forEach(p=>{if(p.f&&m[p.f])m[p.f].k.push(m[p.i])});
    const rows=[['الرقم','الاسم','النسب الكامل','الجنس','متوفى','سنة الميلاد','الجيل','رقم الأب','ملاحظة']];
    const seen=new Set();
    const nasab=p=>{const a=[];let c=p;while(c){a.push(c.n);c=m[c.f]}return a.map((x,j)=>j===0?x:(j===1&&p.s==='F'?'بنت':'بن')+' '+x).join(' ')+' العنقودي'};
    const row=(p,g)=>rows.push([p.i,p.n,nasab(p),p.s==='F'?'أنثى':'ذكر',p.x?'نعم':'',p.b||'',g,p.f||'',p.nt||'']);
    const walk=(p,g)=>{if(seen.has(p.i))return;seen.add(p.i);row(p,g);p.k.forEach(k=>walk(k,g+1))};
    const root=m['I101']||Object.values(m).find(p=>!p.f&&p.k.length);
    if(root)walk(root,1);
    Object.values(m).forEach(p=>{if(!seen.has(p.i)){seen.add(p.i);row(p,'')}});
    const q=v=>{v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
    return rows.map(r=>r.map(q).join(',')).join('\n')+'\n';
  }
  // Reads the records out of the text of data.js
  function parseData(txt){
    return txt.split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l.replace(/,\s*$/,'')));
  }
  const api={makeCSV,parseData};
  if(typeof module!=='undefined')module.exports=api;else window.FamilyCSV=api;
})();
