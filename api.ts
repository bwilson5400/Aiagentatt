export type Role = 'user'|'assistant'|'system'
export interface Message { id:string; role:Role; content:string; imageUrl?:string; ts:number }

export async function chat(messages: Message[]): Promise<Message> {
  const res = await fetch(`${(globalThis as any).__API_BASE__}/api/chat`, {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ messages })
  })
  if(!res.ok) throw new Error(await res.text())
  return await res.json()
}

export async function vision(prompt: string, file: File): Promise<Message> {
  const fd = new FormData()
  fd.append('prompt', prompt)
  fd.append('image', file)
  const res = await fetch(`${(globalThis as any).__API_BASE__}/api/vision`, { method:'POST', body: fd })
  if(!res.ok) throw new Error(await res.text())
  return await res.json()
}
