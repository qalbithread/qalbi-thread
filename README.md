# Qalbi Thread Agent Server — nijer personal auto-reply agent

Messenger + Instagram + WhatsApp e customer message aslei fast human-er moto Banglish reply, order neya, page dekhe shikha. Multiple account support. TikTok e API limitation ase (niche dekho).

## Hard rule (brain.js e lock)
Polite fast Banglish, kokhono rude/angry emoji na, kokhono "dress nai" na, kokhono onno page e pathabe na.
Exact dam: Rolex 750 (1190, Save 440), Jimmy Choo 1050 (1950, Save 900), Jimichu A+ 1350 (2250, Save 900).
COD parcel check, delivery Dhaka 120 / bahire 150, WhatsApp 01705472209, qalbithread.netlify.app.

## Setup (ekbar)
1. **Meta App banaw:** developers.facebook.com → My Apps → Create App → Business type.
2. App e **Messenger** + **Instagram** + **WhatsApp** product add koro.
3. **Page token:** Messenger settings → Qalbi Thread Page connect → Page Access Token copy.
4. **WhatsApp:** WhatsApp product → number 01705472209 add/verify → Phone Number ID + token copy.
   Note: WhatsApp Cloud API te number ta WhatsApp Business app theke alada hote pare, age check koro.
5. `accounts.example.json` copy kore `accounts.json` banaw, token gula bosaw. **accounts.json karo sathe share korba na.**
6. `.env.example` copy kore `.env` banaw, VERIFY_TOKEN nijer moto daw.
7. **Deploy:** server ta online rakho (Railway/Render/VPS jekono) — `npm install && npm start`. Public URL lagbe.
8. **Webhook:** Meta App → Messenger/WhatsApp settings → Callback URL: `https://tomar-server/webhook`, Verify Token: .env er ta. `messages` field subscribe koro. Page ta app er sathe subscribe koro.
9. **Page-learn:** `POST /learn` call korle page er last 25 post pore `data/learned.json` e save hobe.
10. **TikTok:** DM auto-reply official API te sadharon account e nai. TikTok Shop API approval pele `src/tiktok.js` diye comment reply chalu hobe. Totodin TikTok e manual.

## Agent training — kivabe messaging korbe (brain.js)
- Human-er moto polite fast Banglish, greeting e "আমি Qalbi Thread-এর customer support থেকে বলছি".
- Dam bolle exact offer + main price + Save. Colour chaile colour list + chobi pathanor kotha.
- Delivery/COD: Dhaka 120, bahire 150, advance na, parcel check kore taka.
- Complaint/rag: sorry bole somossa sunbe, WhatsApp 01705472209 e druto somadhan. Rude/angry emoji kokhono na.
- Customer chup thakle `followUp()` diye polite follow-up. "Dress nai" / onno page e pathano kokhono na.

## Order niye web e dewa (src/webOrder.js)
Order flow: dress → colour → koyta → nam → thikana → mobile → total shoho confirm.
Confirm hoile order website e jabe:
- `.env` e `WEBSITE_ORDER_API=https://qalbithread.netlify.app/api` dile `POST /order` hobe
  (fields: customer nam/thikana/mobile, items dress/colour/qty/price, delivery, total, COD).
- API na thakle ba website down thakle order `data/orders.json` e save + WhatsApp notify link log hobe, order harabe na.

## Page theke shikha + multiple account
- `POST /learn`: page er last 25 post pore `data/learned.json` e save, reply te account onujayi use hoy.
- Prottek account er `accounts.json` e alada `rules` (identity, WhatsApp, website, delivery, chaile alada products/dam).
  Ek account er rule onno account e jabe na. Notun business account = notun entry + token.

## Test (local, real message/order jabe na)
`npm test` — messaging, order flow, web payload (mock), fallback, multiple account test.
