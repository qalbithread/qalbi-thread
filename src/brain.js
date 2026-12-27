// Qalbi Thread Agent brain — KHALID er training, hard rule kokhono vangbe na
// Messaging: human-er moto polite fast Banglish. Order: colour->qty->nam->thikana->mobile->confirm->web.
// Multiple account: account.rules diye alada dam/identity/WhatsApp/website. Page-learn: account.learned.
const PRODUCTS = [
  { key:'rolex', name:'Rolex White Thread Crystal Georgette', main:1190, offer:750, save:440, colours:['Purple','Black','Green','Maroon','Nil','Lal','Misti Pink'], match:/rolex|crystal|georgette/i },
  { key:'jimmy', name:'Jimmy Choo', main:1950, offer:1050, save:900, colours:[], match:/jimmy|jimi choo|jimichoo/i },
  { key:'jimichu', name:'Jimichu A+', main:2250, offer:1350, save:900, colours:[], note:'Inner ase, boro orna.', match:/jimichu|jimi chu|a\+/i },
];
const IDENTITY = 'আমি Qalbi Thread-এর customer support থেকে বলছি';
const WA = '01705472209', SITE = 'qalbithread.netlify.app';
const sessions = new Map(); // account:sender -> {step, order, lastAt}
const BN = { '১':1,'২':2,'৩':3,'৪':4,'৫':5,'এক':1,'দুই':2,'ekta':1,'akta':1,'duita':2,'tinta':3 };

function cfg(account={}){ const r=account.rules||{};
  return { identity:r.identity||IDENTITY, wa:r.whatsapp||WA, site:r.website||SITE,
    products:r.products||PRODUCTS, deliveryDhaka:r.deliveryDhaka??120, deliveryOutside:r.deliveryOutside??150,
    learned:account.learned||[] }; }
function findProduct(t,ps){ return ps.find(p=>(p.match||new RegExp(p.key,'i')).test(t)); }
function priceLine(p){ return `${p.name} matro ${p.offer} taka (main price ${p.main} taka, Save ${p.save} taka).`; }
function deliveryCharge(thikana,c){ return /dhaka|ঢাকা/i.test(thikana||'') && !/bahir|baire|outside|rajbari|chattogram|khulna|sylhet|barishal|rangpur|mymensingh/i.test(thikana||'') ? c.deliveryDhaka : c.deliveryOutside; }
function parseQty(t){ const m=String(t).match(/\d+/); if(m) return Math.min(20,Math.max(1,+m[0]));
  for(const k in BN) if(String(t).toLowerCase().includes(k)) return BN[k]; return 1; }
function findColour(t,p){ return (p.colours||[]).find(c=>new RegExp(c.replace(' ','\\s*'),'i').test(t))
  || (/lal|red/i.test(t)&&'Lal')||(/kala|black/i.test(t)&&'Black')||(/sobuj|green/i.test(t)&&'Green')
  ||(/nil|blue/i.test(t)&&'Nil')||(/pink|misti/i.test(t)&&'Misti Pink')||(/beguni|purple/i.test(t)&&'Purple')
  ||(/merun|maroon/i.test(t)&&'Maroon')||''; }
// Human moto mone hote choto typing delay (server chaile use korbe)
function replyDelayMs(text){ return Math.min(2500, 600 + String(text).length * 12); }
// Customer chup thakle follow-up (server schedule theke pathabe)
function followUp(account={}){ const c=cfg(account);
  return `Assalamu Alaikum, ${c.identity}. Dress ta ki niben? Stock ase, COD parcel check kore taka. Order korte nam, thikana, mobile number din. WhatsApp ${c.wa}`; }

function reply(text='', senderId='test', account={}){
  const c=cfg(account), t=String(text).toLowerCase().trim();
  const s=sessions.get(senderId)||{step:null,order:{}};
  const save=()=>sessions.set(senderId,{...s,lastAt:Date.now()});

  // ---- Order flow ----
  if(s.step==='colour'){ const p=c.products.find(x=>x.key===s.order.product)||c.products[0];
    s.order.colour=findColour(text,p)||text.trim(); s.step='qty'; save();
    return `${s.order.colour} colour thik ase. Koyta niben? (1 ta hole "1" likhun)`; }
  if(s.step==='qty'){ s.order.qty=parseQty(text); s.step='nam'; save();
    return `Thik ase, ${s.order.qty} ta. Order er jonno apnar nam ta din.`; }
  if(s.step==='nam'){ if(text.trim().length<2) return 'Nam ta thik kore din please.';
    s.order.nam=text.trim(); s.step='thikana'; save();
    return `Dhonnobad ${s.order.nam}. Ekhon full thikana din (basa/road, elaka, jela).`; }
  if(s.step==='thikana'){ s.order.thikana=text.trim(); s.step='mobile'; save();
    return 'Ekhon mobile number ta din, courier call dibe.'; }
  if(s.step==='mobile'){ const mobile=text.replace(/\D/g,'');
    if(mobile.length<11) return 'Mobile number ta thik kore din, 11 digit hobe.';
    s.order.mobile=mobile.slice(-11);
    const p=c.products.find(x=>x.key===s.order.product)||c.products[0];
    const qty=s.order.qty||1, d=deliveryCharge(s.order.thikana,c), total=p.offer*qty+d;
    const o={...s.order, dress:p.name, product:p.name, qty, price:p.offer, delivery:d, total,
      payment:'COD', status:'pending', accountId:account.id||null, platform:account.platform||null,
      time:new Date().toISOString()};
    sessions.delete(senderId);
    return { text:`Order confirm kore rakhlam, website eo diye dicchi.\nNam: ${o.nam}\nThikana: ${o.thikana}\nMobile: ${o.mobile}\nDress: ${p.name}${o.colour?' ('+o.colour+')':''} x${qty} — ${p.offer*qty} taka\nDelivery: ${d} taka\nTotal: ${total} taka\nCOD, parcel check kore taka diben. Kono vul thakle ekhoni bolun. WhatsApp ${c.wa}`, order:o }; }

  // ---- Complaint / rag: always polite ----
  if(/baje|kharap|vul|bhul|late|deri|problem|somossa|refund|ferot|rag|faltu|dhoka|charge beshi/i.test(t))
    return `Assalamu Alaikum, ${c.identity}. Kosto deyar jonno antorik vabe dukkhito. Apnar somossa ta bolun, ami ekhoni thik kore dicchi. Druto somadhaner jonno WhatsApp ${c.wa} e message din, ami nije dekhe nicchi.`;

  // ---- Order korte chai ----
  if(/order|kinbo|nibo|nite chai|booking|confirm kor|checkout/i.test(t)){
    const p=findProduct(t,c.products)||c.products[0];
    s.order={product:p.key, colour:findColour(t,p)||''};
    if(p.colours?.length && !s.order.colour){ s.step='colour'; save();
      return `Ji obosshoi, ${priceLine(p)} Colour: ${p.colours.join(', ')}. Kon colour ta niben?`; }
    s.step='qty'; save();
    return `Ji obosshoi, ${priceLine(p)}${s.order.colour?' Colour: '+s.order.colour+'.':''} COD, parcel check kore taka diben. Koyta niben?`; }

  // ---- Colour jante chai ----
  if(/colour|color|rong/i.test(t)){ const p=findProduct(t,c.products);
    if(p?.colours?.length) return `Ji, ${p.name} er colour: ${p.colours.join(', ')}. ${priceLine(p)} Kon colour ta dekhben bolun, chobi pathacchi.`;
    return `Ji, colour ase. Kon dress tar colour dekhben bolun — Rolex, Jimmy Choo na Jimichu A+? Chobi pathacchi.`; }

  // ---- Delivery / payment ----
  if(/delivery|charge|courier|pathaben|koydin|kobe pabo|bkash|nagad|advance|payment/i.test(t))
    return `Delivery charge Dhaka te ${c.deliveryDhaka} taka, Dhaka bahire ${c.deliveryOutside} taka. Advance lagbe na — COD, parcel check kore tarpor taka diben.`;

  // ---- Dam / discount ----
  if(/dam|price|koto|taka|cost|discount|kom hobe|komano|offer/i.test(t)){ const p=findProduct(t,c.products);
    if(p) return `Assalamu Alaikum, ${c.identity}. ${priceLine(p)}${p.colours?.length?` Colour: ${p.colours.join(', ')}.`:''}${p.note?' '+p.note:''} Delivery Dhaka ${c.deliveryDhaka}, Dhaka bahire ${c.deliveryOutside} taka. COD, parcel check kore taka. Order korben? "order" likhun.`;
    return `Assalamu Alaikum, ${c.identity}. Amader three-piece collection:\n${c.products.map(p=>`• ${p.name} — matro ${p.offer} taka (${p.main}, Save ${p.save})`).join('\n')}\nCOD, parcel check kore taka. Konta dekhben bolun.`; }

  // ---- Dress / collection: kokhono "dress nai" na ----
  if(/dress|collection|dekhaw|dekhan|chobi|photo|pic|design|three.?piece|3.?piece/i.test(t)){ const p=findProduct(t,c.products);
    if(p) return `Ji, ${p.name} ase. ${priceLine(p)}${p.colours?.length?` Colour: ${p.colours.join(', ')}. Kon colour ta dekhben bolun, chobi pathacchi.`:' Kon colour lagbe bolun, chobi pathacchi.'} Website: ${c.site}`;
    return `Ji obosshoi, amader sundor three-piece collection ase. ${c.products.map(p=>`${p.name.split(' ')[0]} ${p.offer}`).join(', ')} taka. Kon dress ta dekhben bolun, chobi pathacchi. Website: ${c.site}`; }

  // ---- Page theke shikha info te answer thakle ----
  const hit=c.learned.find(l=>l && t.length>3 && String(l.text||l).toLowerCase().split(/\W+/).some(w=>w.length>4&&t.includes(w)));
  if(hit) return `Assalamu Alaikum, ${c.identity}. Ji, page e deya ase — bistarito jante bolun, ami bujhiye dicchi. Order korte "order" likhun. WhatsApp ${c.wa}`;

  // ---- Greeting ----
  if(/salam|assalamu|hi|hello|hey|vai|apu|ache|asen/i.test(t))
    return `Wa Alaikumus Salam, ${c.identity}. Bolun, kon dress ta dekhben? ${c.products.map(p=>`${p.name.split(' ')[0]} ${p.offer}`).join(', ')} taka — shob COD, parcel check kore taka.`;

  // ---- Unknown: onno page e pathano kokhono na ----
  return `Assalamu Alaikum, ${c.identity}. Apnar kotha ta bujhlam, ami sahajjo kortesi. Dress er dam jante "dam" likhun, order korte "order" likhun. Druto reply er jonno WhatsApp ${c.wa} eo message dite paren. Website: ${c.site}`;
}
module.exports={ reply, followUp, replyDelayMs, PRODUCTS, IDENTITY };
