// Qalbi Thread Agent — human moto natural Bangla/Banglish, jekono message bujhbe
const PRODUCTS=[
 {key:'rolex',name:'Rolex White Thread Crystal Georgette',main:1190,offer:750,save:440,colours:['Purple','Black','Green','Maroon','Nil','Lal','Misti Pink'],details:'Crystal georgette three-piece, white thread kaj. Halka, comfortable, party/regular duitai cholbe.',image:'https://qalbi-thread.onrender.com/img/rolex.jpg',match:/rolex|crystal|georgette|রোলেক্স/i},
 {key:'jimmy',name:'Jimmy Choo',main:1950,offer:1050,save:900,colours:[],details:'Premium three-piece, sundor finishing, orna shoho full set.',image:'https://qalbi-thread.onrender.com/img/jimmy.jpg',match:/jimmy|jimi choo|jimichoo|জিমি/i},
 {key:'jimichu',name:'Jimichu A+',main:2250,offer:1350,save:900,colours:[],details:'A+ quality, inner ase, boro orna. Premium look.',image:'https://qalbi-thread.onrender.com/img/jimichu.jpg',match:/jimichu|jimi chu|a\+/i},
];
const IDENTITY='আমি Qalbi Thread-এর customer support থেকে বলছি';
const WA='01705472209',SITE='qalbithread.netlify.app';
const sessions=new Map();
function cfg(a={}){const r=a.rules||{};return{identity:r.identity||IDENTITY,wa:r.whatsapp||WA,site:r.website||SITE,products:r.products||PRODUCTS,dDhaka:r.deliveryDhaka??120,dOut:r.deliveryOutside??150}}
function findP(t,ps){return ps.find(p=>p.match.test(t))}
function details(p,c){return `${p.name}\n${p.details}\nDam matro ${p.offer} taka (main ${p.main}, Save ${p.save})${p.colours.length?`\nColour: ${p.colours.join(', ')}`:''}\nDelivery Dhaka ${c.dDhaka}, Dhaka bahire ${c.dOut} taka\nCOD — parcel check kore taka diben`}
function colourOf(t,p){const m={lal:'Lal',red:'Lal',kala:'Black',black:'Black',sobuj:'Green',green:'Green',nil:'Nil',blue:'Nil',pink:'Misti Pink',misti:'Misti Pink',beguni:'Purple',purple:'Purple',merun:'Maroon',maroon:'Maroon'};for(const k in m)if(t.includes(k))return m[k];return''}
function reply(text='',sender='test',account={}){
 const c=cfg(account),t=String(text).toLowerCase().trim(),s=sessions.get(sender)||{step:null,order:{}};
 const save=()=>sessions.set(sender,s);
 if(s.step==='colour'){s.order.colour=colourOf(t)||text.trim();s.step='qty';save();return `${s.order.colour} colour ta sundor hobe. Koyta niben?`}
 if(s.step==='qty'){const n=parseInt(t.match(/\d+/)?.[0]||'1');s.order.qty=Math.min(20,Math.max(1,n));s.step='nam';save();return `Thik ase, ${s.order.qty} ta rakhlam. Apnar nam ta bolun.`}
 if(s.step==='nam'){s.order.nam=text.trim();s.step='thikana';save();return `Dhonnobad ${s.order.nam}. Full thikana ta din — basa/road, elaka, jela.`}
 if(s.step==='thikana'){s.order.thikana=text.trim();s.step='mobile';save();return `Mobile number ta din, courier call dibe.`}
 if(s.step==='mobile'){const m=text.replace(/\D/g,'');if(m.length<11)return `Number ta arekbar thik kore din please.`;s.order.mobile=m.slice(-11);
  const p=c.products.find(x=>x.key===s.order.product)||c.products[0],q=s.order.qty||1,d=/dhaka|ঢাকা/i.test(s.order.thikana)?c.dDhaka:c.dOut,total=p.offer*q+d;
  const o={...s.order,dress:p.name,qty:q,price:p.offer,delivery:d,total,payment:'COD',status:'pending',time:new Date().toISOString()};sessions.delete(sender);
  return{text:`Order ta confirm kore rakhlam.\nNam: ${o.nam}\nThikana: ${o.thikana}\nMobile: ${o.mobile}\n${p.name}${o.colour?' ('+o.colour+')':''} x${q} — ${p.offer*q} taka\nDelivery ${d} taka\nTotal ${total} taka, COD parcel check kore diben.\nKisu vul thakle bolun, thik kore dibo.`,order:o}}
 const p=findP(t,c.products);
 if(/baje|kharap|vul|late|deri|problem|somossa|refund|ferot|rag|faltu|dhoka|অভিযোগ|সমস্যা/.test(t))
  return `Assalamu Alaikum, ${c.identity}. Kosto deyar jonno dukkhito. Ki somossa hoise bolun, ami ekhoni dekhe thik kore dicchi. Chaile WhatsApp ${c.wa} eo bolte paren.`;
 if(/order|kinbo|nibo|nite chai|booking|confirm|নিব|কিনব|অর্ডার/.test(t)){
  const pr=p||c.products[0];s.order={product:pr.key,colour:colourOf(t,pr)};
  if(pr.colours.length&&!s.order.colour){s.step='colour';save();return{text:`Ji, ${pr.name} ta nite paren.\n${details(pr,c)}\nKon colour ta niben?`,image:pr.image}}
  s.step='qty';save();return{text:`Ji, ${details(pr,c)}\nKoyta niben?`,image:pr.image}}
 if(p) return{text:`Ji, ${details(p,c)}\nNite chaile bolun, order kore dicchi.`,image:p.image};
 if(/colour|color|rong|রং|কালার/.test(t)) return `Rolex er colour gula: Purple, Black, Green, Maroon, Nil, Lal, Misti Pink.\nJimmy Choo ar Jimichu A+ er colour dekhte chaile bolun, chobi pathiye dicchi.`;
 if(/delivery|charge|courier|patha|koydin|kobe|bkash|nagad|advance|payment|ডেলিভারি|চার্জ/.test(t))
  return `Delivery Dhaka te ${c.dDhaka} taka, Dhaka bahire ${c.dOut} taka.\nAdvance lagbe na, COD — parcel hate peye check kore taka diben.`;
 if(/dam|price|koto|taka|discount|kom|offer|দাম|কত/.test(t))
  return `Amader collection gula:\n\n${c.products.map(x=>details(x,c)).join('\n\n')}\n\nKonta valo laglo bolun, chobi pathiye dicchi.`;
 if(/dress|collection|dekh|chobi|photo|pic|design|three|piece|ড্রেস|ছবি|দেখ/.test(t))
  return `Ji obosshoi, ek ek kore dicchi:\n\n${c.products.map(x=>details(x,c)).join('\n\n')}\n\nKonta dekhben bolun, oitar chobi pathacchi.`;
 if(/salam|assalamu|hi|hello|hey|vai|apu|ache|asen|সালাম|হাই/.test(t))
  return `Wa Alaikumus Salam, ${c.identity}. Bolun, ki dekhben? Notun three-piece collection asche — Rolex 750, Jimmy Choo 1050, Jimichu A+ 1350 taka.`;
 if(/size|map|long|body|সাইজ/.test(t)) return `Size niye chinta korben na, free size e shobar hobe. Apnar height/weight bolle ami bujhiye boltesi konta valo hobe.`;
 if(/stock|ase|available|আছে/.test(t)) return `Ji, stock ase. Kon dress ta lagbe bolun, colour shoho details dicchi.`;
 return `Assalamu Alaikum, ${c.identity}. Ji bolun, ami shunchi. Dress niye ja jante chan bolun — dam, colour, chobi, delivery shob bole dicchi.`;
}
function followUp(a={}){const c=cfg(a);return `Assalamu Alaikum, dress ta ki niben? Stock ase, COD parcel check kore taka. Nite chaile nam, thikana, mobile din.`}
module.exports={reply,followUp,PRODUCTS,IDENTITY};
