// TikTok: NOTE — TikTok er official API diye DM auto-reply sadharon account e pawa jay na.
// TikTok Shop / Business API approval lagbe. Ekhane comment reply structure ready rakha holo:
// Shop API approval pele webhook e comment asle brain.reply() diye reply pathano jabe.
const { reply } = require('./brain');
async function handleTikTokComment(account, comment){
  const text = reply(comment.text, `tiktok:${comment.userId}`, account);
  const out = typeof text === 'string' ? text : text.text;
  // TODO: TikTok Shop API token pele ekhane comment reply POST hobe
  console.log('[TikTok comment reply ready, API approval lagbe]', out);
  return { ready:true, needsApiApproval:true, reply:out };
}
module.exports = { handleTikTokComment };
