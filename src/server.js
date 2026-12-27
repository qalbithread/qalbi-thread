require('dotenv').config();
const express = require('express');
const fs = require('fs'); const path = require('path');
const { reply } = require('./brain');
const meta = require('./meta');
const { handleTikTokComment } = require('./tiktok');
const { submitOrder } = require('./webOrder');
const app = express(); app.use(express.json());
const VERIFY = process.env.VERIFY_TOKEN || 'qalbi-verify-token';
const accountsPath = path.join(__dirname,'..','accounts.json');
const accounts = fs.existsSync(accountsPath) ? JSON.parse(fs.readFileSync(accountsPath)) : [];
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
  const out = typeof r==='string'?r:r.text;
  if (r.order) { // order confirm -> website e POST, na parle orders.json + WhatsApp notify link log
    const res = await submitOrder(r.order, acc);
    console.log('order', res.mode, res.payload.total, res.waNotifyLink);
  }
  await send(account, sender, out); // fast instant reply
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
app.get('/',(req,res)=>res.send('Qalbi Thread Agent chalu ase. Auto reply ON.'));
app.listen(process.env.PORT||3000, ()=>console.log('Qalbi Agent server chalu, port', process.env.PORT||3000));
