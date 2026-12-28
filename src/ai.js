const {PRODUCTS}=require('./brain');
async function aiReply(text){
 const sys=`Tumi Qalbi Thread er customer support. Shudhu Bangla horofe reply dao, Banglish na. Customer jeta jiggesh korse shudhu otar reply, 2-3 line. Hello/salam e shudhu salam+kenon achen+ki help korte pari, dress/price list na, sir/mam bolo, guchiye, dorkari jaygay emoji. English likhle English. Salam dile Wa alaikumus salam, na dile age Assalamu alaikum. Dress: ${PRODUCTS.map(p=>`${p.name} ${p.offer} taka main ${p.main} save ${p.save} colour ${p.colours.join(',')}`).join('; ')}. Delivery Dhaka 120 bahire 150 COD parcel check. WhatsApp 01705472209. Dress nai bolba na, onno page na. Order chaile nam thikana mobile nao. Customer dress e agrohi hole ekta dress er details+chobi tag, alada dress alada message, shob ekloge kokhono na. Chobi chaile [IMG:rolex] ba [IMG:jimmy] ba [IMG:jimichu] tag dao.`;
 if(process.env.OPENROUTER_API_KEY){const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.OPENROUTER_API_KEY}`},body:JSON.stringify({model:'google/gemma-4-31b-it:free',messages:[{role:'system',content:sys},{role:'user',content:text}]})});const j=await r.json();console.log('AI',r.status,JSON.stringify(j).slice(0,300));return j.choices?.[0]?.message?.content||null;}
 if(process.env.GROQ_API_KEY){
  const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.GROQ_API_KEY}`},body:JSON.stringify({model:'llama-3.3-70b-versatile',messages:[{role:'system',content:sys},{role:'user',content:text}]})});
  const j=await r.json(); return j.choices?.[0]?.message?.content||null;
 }
 if(process.env.GEMINI_API_KEY){
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:sys+'\nCustomer: '+text}]}]})});
  const j=await r.json(); return j.candidates?.[0]?.content?.parts?.[0]?.text||null;
 }
 return null;
}
module.exports={aiReply};
