require('dotenv').config();
const express = require('express');
const fs = require('fs'); const path = require('path');
const { reply } = require('./brain');
const { aiReply } = require('./ai');
const meta = require('./meta');
const { handleTikTokComment } = require('./tiktok');
const { submitOrder } = require('./webOrder');
const app = express(); app.use(express.json());
const VERIFY = process.env.VERIFY_TOKEN || 'qalbi-verify-token';
const accountsPath = path.join(__dirname,'..','accounts.json');
let accounts = fs.existsSync(accountsPath) ? JSON.parse(fs.readFileSync(accountsPath)) : [];
if (!accounts.length && process.env.PAGE_ACCESS_TOKEN) accounts = [{ id:'qalbi-fb', name:'Qalbi Thread Facebook', platform:'messenger', pageId:process.env.PAGE_ID||'', pageAccessToken:process.env.PAGE_ACCESS_TOKEN, rules:{identity:'আমি Qalbi Thread-এর customer support থেকে বলছি',whatsapp:'01705472209',website:'qalbithread.netlify.app',deliveryDhaka:120,deliveryOutside:150} }];
const byPage = id => accounts.find(a=>a.pageId===String(id)) || accounts[0] || {};
const byPhone = id => accounts.find(a=>a.phoneNumberId===String(id)) || accounts.find(a=>a.platform==='whatsapp') || {};
function saveOrder(o){ const f=path.join(__dirname,'..','data','orders.json');
  const list=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):[]; list.push(o); fs.writeFileSync(f,JSON.stringify(list,null,2)); }
function saveLearned(items){ const f=path.join(__dirname,'..','data','learned.json');
  const list=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):[]; fs.writeFileSync(f,JSON.stringify([...list,...items],null,2)); }
function learnedFor(account){ const f=path.join(__dirname,'..','data','learned.json');
  try{ return fs.existsSync(f)?JSON.parse(fs.readFileSync(f)).filter(x=>!x.accountId||x.accountId===account.id):[]; }catch{ return []; } }
async function answer(account, sender, text, send){
  const acc = { ...account, learned: learnedFor(account) }; // page theke shikha, account onujayi
  const r = reply(text, `${account.id||'acc'}:${sender}`, acc);
  let out = typeof r==='string'?r:r.text;
  try{ const ai=await aiReply(text); if(ai){ out=ai.replace(/\[IMG:(rolex|jimmy|jimichu)\]/g,'').trim(); const m=ai.match(/\[IMG:(rolex|jimmy|jimichu)\]/); if(m) r.image=`https://qalbi-thread.onrender.com/img/${m[1]}.jpg`; } }catch(e){console.error('ai',e)}
  if (r.order) { // order confirm -> website e POST, na parle orders.json + WhatsApp notify link log
    const res = await submitOrder(r.order, acc);
    console.log('order', res.mode, res.payload.total, res.waNotifyLink);
  }
  if (r.image) await meta.sendImage(account, sender, r.image);
  await send(account, sender, out);
}
// Webhook verify (Messenger/Instagram/WhatsApp ek endpoint)
app.get('/webhook',(req,res)=>{
  if (req.query['hub.mode']==='subscribe' && req.query['hub.verify_token']===VERIFY)
    return res.send(req.query['hub.challenge']);
  res.sendStatus(403);
});
app.post('/webhook', async (req,res)=>{
  res.sendStatus(200); // Meta ke fast 200, reply pore pathai
  try{
    for (const entry of req.body.entry||[]){
      // Messenger + Instagram messaging
      for (const ev of entry.messaging||[]){
        if (!ev.message?.text || ev.message.is_echo) continue;
        const acc = byPage(entry.id);
        const send = acc.platform==='instagram' ? meta.sendInstagram : meta.sendMessenger;
        await answer(acc, ev.sender.id, ev.message.text, send);
      }
      // WhatsApp
      for (const ch of entry.changes||[]){
        for (const m of ch.value?.messages||[]){
          if (m.type!=='text') continue;
          const acc = byPhone(ch.value.metadata?.phone_number_id);
          await answer(acc, m.from, m.text.body, meta.sendWhatsApp);
        }
      }
    }
  }catch(e){ console.error(e); }
});
// TikTok comment webhook (Shop API approval er por)
app.post('/webhook/tiktok', async (req,res)=>{ res.json(await handleTikTokComment(accounts.find(a=>a.platform==='tiktok')||{}, req.body)); });
// Page-learn trigger
app.post('/learn', async (req,res)=>{
  const out=[];
  for (const a of accounts.filter(x=>x.pageId&&x.pageAccessToken&&!String(x.pageAccessToken).includes('EKHANE')))
    out.push(...await meta.learnFromPage(a, saveLearned));
  res.json({ learned: out.length });
});
app.use('/img',express.static(path.join(__dirname,'..','public')));
app.get('/api/test',async(req,res)=>{ const q=req.query.q||'dam koto'; const r=reply(q,'dashboard-test',accounts[0]||{}); let out=typeof r==='string'?r:r.text; try{const ai=await aiReply(q); out=ai||'AI NULL key='+(process.env.OPENROUTER_API_KEY?'yes':'no');}catch(e){out='AI THROW '+e.message} res.json({reply:out}); });
app.get('/',(req,res)=>res.send(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Qalbi Thread Agent</title><style>body{font-family:sans-serif;background:#111;color:#fff;padding:20px;max-width:600px;margin:auto}input,button{width:100%;padding:14px;margin:8px 0;border-radius:10px;border:0;font-size:16px}button{background:#e91e63;color:#fff}#out{background:#222;padding:14px;border-radius:10px;white-space:pre-wrap}</style><h2>Qalbi Thread Agent</h2><p>Auto reply: <b>ON</b> | Messenger connected</p><p>Rolex 750 | Jimmy Choo 1050 | Jimichu A+ 1350<br>Delivery Dhaka 120, bahire 150, COD parcel check</p><h3>Test reply</h3><input id=q value="dam koto"><button onclick="fetch('/api/test?q='+encodeURIComponent(q.value)).then(r=>r.json()).then(j=>out.textContent=j.reply)">Reply dekho</button><div id=out></div><p>Customer Messenger e message dile agent nije reply dibe. Order nile ekhane janano hobe.</p>`));
app.listen(process.env.PORT||3000, ()=>console.log('Qalbi Agent server chalu, port', process.env.PORT||3000));
