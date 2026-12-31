/* Demlik: menü maliyeti, örnek satışlar ve stok hesabı. index.html (müşteri) ve isletme.html (işletme) birlikte okur. */
/* ajans sitesindeki canlı örnek (?ornek=1, çerçeve içinde): kafe kapalıyken ya da sabah erken saatte de denenebilsin diye saat 15'e kaydırılır. Tam saat kaydığı için iki ekran aynı anı gösterir */
window.ORNEKTE=parent!==window&&new URLSearchParams(location.search).get('ornek')==='1';
if(ORNEKTE){const D=Date,s=new D().getHours();if(s<11||s>20){const f=(15-s)*36e5;window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+f)}static now(){return D.now()+f}}}}
window.DEMLIK=(()=>{
const SK='demlik-siparis';
const oku=()=>{try{const l=JSON.parse(localStorage.getItem(SK)||'[]');return Array.isArray(l)?l.filter(x=>x.mod==='masa'||x.tur):[]}catch(e){return[]}};
/* ====== MENÜ VE STOK: ad ve fiyatlar index.html ile aynı olmalı (araclar/yayinla.py karşılaştırır) ====== */
const SAAT=[[8,23],[7,22],[7,22],[7,22],[7,22],[7,22],[8,23]];
const U=[ // [ad, fiyat, görsel, ne kadar sevilir, tatlı mı, harcadığı malzeme]
 ['Latte',140,'latte',16,0,{kahve:18,sut:220}],['Türk kahvesi',95,'turk',13,0,{turk:8}],['Cappuccino',140,'cappuccino',9,0,{kahve:18,sut:160}],['Filtre kahve',110,'filtre',10,0,{kahve:16}],['Espresso',85,'espresso',4,0,{kahve:9}],['Cortado',120,'cortado',4,0,{kahve:18,sut:80}],['Mocha',155,'mocha',5,0,{kahve:18,sut:180,cikolata:30}],['Matcha latte',160,'matcha',3,0,{matcha:3,sut:200}],['Sıcak çikolata',145,'cikolata',4,0,{cikolata:50,sut:200}],['Salep',130,'salep',7,0,{sut:220}],['Demli çay',40,'cay',15,0,{cay:3}],
 ['Buzlu latte',150,'buzlu',6,0,{kahve:18,sut:180}],['Cold brew tonik',165,'coldbrew',2,0,{kahve:20}],['Ev limonatası',110,'limonata',3,0,{limon:2}],['Buzlu Americano',120,'b_americano',4,0,{kahve:18}],['Buzlu karamel latte',165,'b_karamel',3,0,{kahve:18,sut:180}],['Buzlu mocha',165,'b_mocha',2,0,{kahve:18,sut:180,cikolata:30}],['Buzlu matcha',170,'b_matcha',1.5,0,{matcha:3,sut:200}],['Çilekli limonata',125,'b_cilek',1.5,0,{limon:2}],['Buzlu şeftali çayı',95,'b_seftali',1.2,0,{cay:4}],['Hibiskus serinliği',100,'b_hibiskus',.5,0,{limon:1}],
 ['San Sebastian',190,'sansebastian',13,1,{sanseb:1}],['Demlik kahvaltısı',290,'kahvalti',6,1,{simit:1,kahvalti:1}],['Tiramisu',185,'tiramisu',5,1,{tiramisu:1}],['Çikolatalı kurabiye',85,'kurabiye',9,1,{kurabiye:1}],['Bademli brownie',150,'brownie',4,1,{brownie:1}],['Tereyağlı simit',90,'simit',11,1,{simit:1}]];
const MZ={ // malzeme: [ad, gösterilen birim, birim kaç, bir teslimat, sabah kaç günlük vardı]
 kahve:['Kahve çekirdeği','kg',1000,5000,3.4],sut:['Süt','litre',1000,10000,1.25],turk:['Türk kahvesi','kg',1000,1000,4.1],cay:['Çay','kg',1000,1000,6],cikolata:['Çikolata sosu','litre',1000,1000,2.6],matcha:['Matcha','gram',1,100,5.2],limon:['Limon','adet',1,20,2.3],sanseb:['San Sebastian','dilim',1,12,1.3],simit:['Simit','adet',1,20,1.12],kahvalti:['Kahvaltı tabağı','porsiyon',1,10,1.9],tiramisu:['Tiramisu','porsiyon',1,8,1.7],kurabiye:['Kurabiye','adet',1,24,2.2],brownie:['Brownie','dilim',1,12,.7]};
const UB=Object.fromEntries(U.map(u=>[u[0],u])),tl=n=>Math.round(n).toLocaleString('tr-TR')+' ₺',GUNAD=['pazar','pazartesi','salı','çarşamba','perşembe','cuma','cumartesi'],iki=n=>String(n).padStart(2,'0'),sd=t=>{const x=new Date(t);return iki(x.getHours())+'.'+iki(x.getMinutes())};
/* örnek satışlar: tarihten üretilir, aynı gün hep aynı çıkar; müşteri tarafından verilen siparişler üstüne eklenir */
const YOG={7:6,8:10,9:12,10:10,11:8,12:8,13:9,14:8,15:9,16:9,17:7,18:5,19:4,20:4,21:3,22:2},BEL={};
const gun=(k=0)=>{const x=new Date();return new Date(x.getFullYear(),x.getMonth(),x.getDate()-k)};
function uret(k){
 const g=gun(k),an=+g;if(BEL[an])return BEL[an];let h=(g.getFullYear()*372+g.getMonth()*31+g.getDate())*2654435761>>>0;
 const r=()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<5;i++)r();
 const [a,b]=SAAT[g.getDay()],hs=g.getDay()%6===0,top=Object.entries(YOG).filter(([s])=>s>=a&&s<b).reduce((t,x)=>t+x[1],0),N=(hs?138:96)*(.9+r()*.2),L=[];
 const sec=(tat,s)=>{const q=U.filter(u=>u[4]===tat).map(u=>[u[0],u[3]*(tat?(/simit|kahvalt/i.test(u[0])?(s<12?2.6:.35):s<11?.4:1.3):1)]);let z=r()*q.reduce((t,x)=>t+x[1],0);for(const [ad,w] of q)if((z-=w)<=0)return ad;return q[0][0]};
 for(let s=a;s<b;s++)for(let i=Math.round(YOG[s]/top*N*(.75+r()*.5));i>0;i--){const ur={},ek=ad=>ur[ad]=(ur[ad]||0)+1;ek(sec(0,s));if(r()<.46)ek(sec(1,s));if(r()<.34)ek(sec(0,s));if(r()<.1)ek(sec(1,s));
  L.push({t:an+(s*60+r()*60)*6e4,masa:1+Math.floor(r()*12),urun:Object.entries(ur).map(([ad,m])=>({ad,m})),top:Object.entries(ur).reduce((t,[ad,m])=>t+UB[ad][1]*m,0)})}
 return BEL[an]=L.sort((x,y)=>x.t-y.t)}
const canli=k=>{const a=+gun(k),b=+gun(k-1);return oku().filter(x=>!x.tur&&x.durum!=='iptal'&&x.t>=a&&x.t<b).map(x=>({...x,canli:1}))};
const satis=(k,son)=>[...uret(k),...canli(k)].filter(x=>x.t<=son).sort((x,y)=>x.t-y.t); // k gün önceki satışlar, verilen ana kadar
const ciro=L=>L.reduce((t,x)=>t+x.top,0),adet=L=>{const m={};L.forEach(x=>x.urun.forEach(u=>m[u.ad]=(m[u.ad]||0)+u.m));return m},harca=L=>{const m={};L.forEach(x=>x.urun.forEach(u=>{const q=UB[u.ad]?.[5];for(const k in q)m[k]=(m[k]||0)+q[k]*u.m}));return m};
/* stok: sabahki miktar + gelen teslimat - satılanların harcadığı */
const gl=()=>{try{const g=JSON.parse(localStorage.getItem('demlik-stok')||'{}');return g.gun===+gun()?g.gelen:{}}catch(e){return{}}},glYaz=g=>{try{localStorage.setItem('demlik-stok',JSON.stringify({gun:+gun(),gelen:g}))}catch(e){}};
function stok(){
 const G=gl(),n=Date.now(),h=harca(satis(0,n)),hf=[1,2,3,4,5,6,7].map(k=>harca(uret(k))),[ac,kp]=SAAT[gun().getDay()],bz=uret(7),t7=n-7*864e5; // günün kalanı, geçen haftanın aynı gününe göre tahmin edilir
 return Object.entries(MZ).map(([k,[ad,br,bl,pk,gn]])=>{
  const ort=hf.reduce((t,x)=>t+(x[k]||0),0)/7,bas=Math.max(1,Math.round(ort*gn/(bl>1?bl/10:1))*(bl>1?bl/10:1)),gelen=(G[k]||0)*pk,kal=Math.max(0,bas+gelen-(h[k]||0));
  let q=kal,biter=null,kalanG=0;for(const x of bz)if(x.t>t7){const c=harca([x])[k]||0;kalanG+=c;q-=c;if(q<0&&!biter)biter=x.t+7*864e5}
  const yarin=(kal-kalanG)/ort,ds=kal<=0?0:biter?1:yarin<1?2:3;
  return{k,ad,br,bl,pk,gelen:G[k]||0,kal,oran:kal/(bas+gelen),biter,ds,kalanG,gunYet:kal/ort,ne:['Bitti. Menüde “Bugün bitti” yazıyor.',biter?`Bugün ${sd(biter)} gibi biter.`:'','Bugüne yeter, yarına yetmez.',`Yaklaşık ${Math.max(1,Math.floor(kal/ort))} gün yeter.`][ds]}}).sort((a,b)=>a.ds-b.ds||(a.biter||0)-(b.biter||0)||a.gunYet-b.gunYet)}
/* müşteri tarafı için: malzemelerden elde kalan ve bir ürünün harcadığı */
const kalanlar=()=>Object.fromEntries(stok().map(x=>[x.k,x.kal])),recete=ad=>UB[ad]?.[5]||{};
return{SK,oku,SAAT,U,MZ,UB,tl,GUNAD,iki,sd,gun,uret,canli,satis,ciro,adet,harca,gl,glYaz,stok,kalanlar,recete};
})();
