import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import OpenAI from 'openai'

const app = express()
app.use(cors())
app.use(express.json({ limit:'10mb' }))

const upload = multer({ storage: multer.memoryStorage(), limits:{ fileSize: 8*1024*1024 }})

// Health
app.get('/health', (_req,res)=> res.json({ok:true, ts:Date.now()}))

function demoCoach(prompt:string){
  // Very lightweight rule‑based fallback
  const tips:string[] = []
  const low = prompt.toLowerCase()
  if(low.includes('opus')) tips.push('Common OPUS coaching: verify account context, confirm line selection, then preview taxes/fees before committing. Watch for pending device on the same line.')
  if(low.includes('pitch')) tips.push('Pitch arc: Open ➜ Discover ➜ Value Map ➜ Social proof ➜ Close with an easy next step. Keep it under 30s.')
  if(low.includes('fiber')) tips.push('Fiber vs cable: symmetrical speeds, lower latency, higher reliability; bundle discounts if available.')
  tips.push('Checklist: Discovery (needs, lines, trade‑in), Quote (taxes/fees), Incentives (FAN/AutoPay), Attach (case, charger, protection), Follow‑up in 3–5 days.')
  return tips.join('\n• ')
}

function hasKey(){ return !!process.env.OPENAI_API_KEY }

app.post('/api/chat', async (req, res)=>{
  const messages = req.body?.messages || []
  const user = messages[messages.length-1]?.content || ''
  if(!hasKey()){
    return res.json({ id: String(Date.now()), role:'assistant', ts: Date.now(), content: 'Demo mode (no API key).\n• ' + demoCoach(user) })
  }
  try{
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role:'system', content: `You are AT&T AI Coach. Be concise, friendly, and practical. You can offer OPUS guidance at a high level (no proprietary data), pitch coaching, rebuttals, and ethical selling tips. Ask for missing context, then give step-by-step guidance.`},
        ...messages.map((m:any)=>({ role: m.role, content: m.content }))
      ],
      temperature: 0.4
    })
    const content = completion.choices[0]?.message?.content || 'No response'
    res.json({ id: String(Date.now()), role:'assistant', ts: Date.now(), content })
  }catch(err:any){
    res.status(500).send(err.message || 'Chat error')
  }
})

app.post('/api/vision', upload.single('image'), async (req, res)=>{
  const prompt = String(req.body?.prompt || 'Analyze the image for sales coaching.')
  const buf = req.file?.buffer
  if(!buf){
    return res.status(400).send('No image')
  }
  const imageB64 = buf.toString('base64')
  const dataUrl = `data:${req.file?.mimetype};base64,${imageB64}`

  if(!hasKey()){
    return res.json({ id: String(Date.now()), role:'assistant', ts: Date.now(), content: 'Demo mode (no API key). I see an image attached. Tip: highlight current plan, taxes/fees, and bundle savings; confirm trade‑in status before quoting.' })
  }

  try{
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role:'system', content: 'You analyze images and give succinct sales coaching for AT&T retail scenarios. Avoid proprietary OPUS screenshots beyond generic guidance.'},
        { role:'user', content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: dataUrl } }
        ] as any }
      ]
    })
    const content = completion.choices[0]?.message?.content || 'No response'
    res.json({ id: String(Date.now()), role:'assistant', ts: Date.now(), content })
  }catch(err:any){
    res.status(500).send(err.message || 'Vision error')
  }
})

const port = Number(process.env.PORT || 8787)
app.listen(port, ()=> console.log('AI Coach server on http://localhost:'+port))
