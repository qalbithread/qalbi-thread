// Meta Graph API send: Messenger + Instagram + WhatsApp
const GRAPH = 'https://graph.facebook.com/v21.0';
async function post(url, body, token){
  const r = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`}, body:JSON.stringify(body) });
  const j = await r.json().catch(()=>({}));
  if (!r.ok) console.error('Meta send error', r.status, JSON.stringify(j));
  return j;
}
// Messenger / Instagram: Page access token diye
async function sendMessenger(account, recipientId, text){
  return post(`${GRAPH}/me/messages`, { recipient:{id:recipientId}, messaging_type:'RESPONSE', message:{text} }, account.pageAccessToken);
}
async function sendInstagram(account, recipientId, text){
  // Instagram DM o same endpoint, IG account Page er sathe linked thakte hobe
  return sendMessenger(account, recipientId, text);
}
// WhatsApp Cloud API
async function sendWhatsApp(account, to, text){
  return post(`${GRAPH}/${account.phoneNumberId}/messages`,
    { messaging_product:'whatsapp', to, type:'text', text:{ body:text } }, account.whatsappToken);
}
// Page-learn: page post pore learned info save
async function learnFromPage(account, save){
  const r = await fetch(`${GRAPH}/${account.pageId}/posts?fields=message,created_time&limit=25&access_token=${account.pageAccessToken}`);
  const j = await r.json();
  const posts = (j.data||[]).map(p=>p.message).filter(Boolean);
  const learned = posts.map(message=>({ account:account.id, message, time:new Date().toISOString() }));
  if (save) save(learned);
  return learned;
}
async function sendImage(account, recipientId, url){ if(!url) return; return post(`${GRAPH}/me/messages`, {recipient:{id:recipientId}, messaging_type:'RESPONSE', message:{attachment:{type:'image',payload:{url,is_reusable:true}}}}, account.pageAccessToken); }
module.exports = { sendMessenger, sendInstagram, sendWhatsApp, learnFromPage, sendImage };
