import { get, set } from 'idb-keyval'
import type { Message } from './api'

const KEY = 'att-ai-history-v1'

export async function loadHistory(): Promise<Message[]>{
  return (await get(KEY)) || []
}
export async function saveHistory(msgs: Message[]){
  await set(KEY, msgs)
}
export async function clearHistory(){
  await set(KEY, [])
}
