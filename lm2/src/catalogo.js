/* ===================== Catálogo (dados): amostras já feitas do N2 e do alemão A1–B1 (a triagem é o Portão das Palavras, em portao.js; as correções, em catfix.js) ===================== */
const CAT={
  n2:{lang:"ja",title:"Japonês N2",items:()=>DATA.n2.map(a=>({w:a[0],r:a[1],m:a[2],lvl:"N2"})),fakes:()=>DATA.n2fake,sample:50,nfake:8},
  deA1:{lang:"de",title:"Alemão A1",items:()=>DE_CAT.lists.A1.map(a=>({w:a[0],m:a[1],lvl:"A1"})),fakes:()=>DE_CAT.fakes,sample:50,nfake:8},
  deA2:{lang:"de",title:"Alemão A2",items:()=>DE_CAT.lists.A2.map(a=>({w:a[0],m:a[1],lvl:"A2"})),fakes:()=>DE_CAT.fakes,sample:50,nfake:8},
  deB1:{lang:"de",title:"Alemão B1",items:()=>DE_CAT.lists.B1.map(a=>({w:a[0],m:a[1],lvl:"B1"})),fakes:()=>DE_CAT.fakes,sample:50,nfake:8}
};
const CAT_ITEMS={}; const catItems=k=>CAT_ITEMS[k]||(CAT_ITEMS[k]=CAT[k].items().map(it=>catCorrige(CAT[k].lang,it)));
const catState=k=>S.catalog[k]||(S.catalog[k]={ans:{},ps:{},chk:{},sampDone:false,est:null,best:0,bestW:0});
function catStats(k){
  const c=catState(k), items=catItems(k); let kk=0,v=0,u=0; items.forEach((it,i)=>{ if(it.fora) return; const a=c.ans[i]; if(a==="k")kk++; else if(a==="v")v++; else if(a==="u")u++; });
  const seen=kk+v+u; let cc=0,cn=0; for(const i in c.chk){ if(!items[i]||items[i].fora) continue; cn++; if(c.chk[i]) cc++; } let pf=0,pn=0; for(const i in c.ps){ pn++; if(c.ps[i]==="k") pf++; }
  const acc=cn>=5?cc/cn:(cc+1)/(cn+1), rate=seen?Math.min(1,kk/seen*acc):null;
  return {N:items.filter(x=>!x.fora).length,k:kk,v,u,seen,cc,cn,pf,pn,rate};
}
function catToQueue(k,i,a){
  const it=catItems(k)[i], l=CAT[k].lang; const st=a==="v"?"v":"u";
  let v; if(l==="ja") v={id:jaId(it.w),lang:"ja",w:it.w,r:it.r||it.w,m:it.m,mEn:true,src:st,lvl:it.lvl,ex:null};
  else { const m=it.w.match(/^(der|die|das)\s+(.*)$/); v={id:deId(m?m[2]:it.w),lang:"de",w:m?m[2]:it.w,art:m?m[1]:"",m:it.m,mEn:true,src:st,lvl:it.lvl,ex:null}; }
  v.catKey=it.key; const e=exFor(l,it.key); if(e){ v.ex=e.ex; v.exEn=e.exEn; }
  if(!C[l].byId[v.id]){ addWord(l,Object.assign({},v)); S.extraWords=(S.extraWords||[]).concat([v]); S.order[l].push(v.id); JA_INDEX=null; }
}
