import React, { useEffect, useRef, useState } from 'react'
import { chat, vision, type Message } from './api'
import { loadHistory, saveHistory, clearHistory } from './storage'
import playbook from './playbook.json'

function uid(){ return Math.random().toString(36).slice(2) }

export default function App(){
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [upload, setUpload] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(()=>{ (async()=>{ setMessages(await loadHistory()) })() },[])
  useEffect(()=>{ listRef.current?.scrollTo({top:10**6, behavior:'smooth'}) }, [messages])
  useEffect(()=>{ saveHistory(messages) }, [messages])

  async function send(){
    if(!input.trim() && !upload) return
    const user: Message = { id:uid(), role:'user', content: input.trim(), ts:Date.now() }
    let assistant: Message | null = null
    setMessages(m => [...m, user])
    setInput('')
    setBusy(true)
    try{
      if(upload){
        assistant = await vision(user.content || 'Analyze this image and give sales coaching tips.', upload)
      }else{
        assistant = await chat([...messages, user])
      }
    }catch(e:any){
      assistant = { id:uid(), role:'assistant', content:`⚠️ ${e.message || 'Error'}\nDemo tip: If the backend has no API key, it returns mock coaching so you can still test.`, ts:Date.now()}
    }finally{
      setUpload(null)
      setBusy(false)
    }
    setMessages(m => assistant ? [...m, assistant] : m)
  }

  function quickPrompt(text:string){
    setInput(text)
  }

  async function wipe(){
    if(confirm('Clear local chat history?')){
      await clearHistory()
      setMessages([])
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Quick tools">
        <div className="topbar">
          <div className="brand-dot" aria-hidden="true"></div>
          <div className="title">AT&amp;T AI Coach</div>
          <span className="badge" title="Unofficial community tool">Unofficial</span>
        </div>

        <div className="section-title">Quick Prompts</div>
        <div className="card" role="list">
          {playbook.quickPrompts.map((p:any)=>(
            <div key={p.label} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginBottom:8}} role="listitem">
              <button className="button secondary" onClick={()=>quickPrompt(p.text)} aria-label={p.label}>{p.label}</button>
            </div>
          ))}
          <button className="button ghost" onClick={wipe} style={{marginTop:8}}>Clear history</button>
        </div>

        <div className="section-title">Playbook</div>
        <div className="card playbook-list">
          {playbook.checklists.map((c:any)=>(
            <label key={c.title} className="playbook-item">
              <input type="checkbox" />
              <div>
                <div style={{fontWeight:700,marginBottom:6}}>{c.title}</div>
                <ul style={{paddingLeft:18,margin:0}}>
                  {c.items.map((it:string)=>(<li key={it}>{it}</li>))}
                </ul>
              </div>
            </label>
          ))}
        </div>

        <p className="helper" style={{marginTop:12}}>
          Tip: Attach a photo of a price sheet, device shelf, promo flyer, or an OPUS screen (where policy allows) to get targeted coaching.
        </p>
      </aside>

      <main className="chat" aria-label="Chat">
        <div className="messages" ref={listRef}>
          {messages.map(m=> (
            <div key={m.id} className={"msg " + m.role}>
              <div className="bubble" role="article">
                {m.imageUrl && <img src={m.imageUrl} alt="uploaded" className="thumb" style={{width:120,height:'auto',marginBottom:8}}/>}
                <div style={{whiteSpace:'pre-wrap'}}>{m.content}</div>
              </div>
              <div className="meta">{new Date(m.ts).toLocaleString()}</div>
            </div>
          ))}
        </div>

        <div className="composer">
          <form onSubmit={(e)=>{e.preventDefault(); send()}}>
            <textarea className="textbox" placeholder="Ask for OPUS help, a pitch, or upload a photo for coaching..." value={input} onChange={e=>setInput(e.target.value)} />
            <div className="uploader">
              <input id="file" type="file" accept="image/*" style={{display:'none'}} onChange={e=>{ const f=e.target.files?.[0]; if(f) setUpload(f)}}/>
              <label htmlFor="file" className="button secondary">Attach</label>
              <button className="button" type="submit" disabled={busy}>{busy? 'Thinking…':'Send'}</button>
            </div>
          </form>
          {upload && <div className="helper" style={{marginTop:6}}>Attached: {upload.name}</div>}
        </div>
      </main>
    </div>
  )
}
