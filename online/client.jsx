import React from 'react'
import {createRoot} from 'react-dom/client'
import Editor from '../academic-site/app/editor'
const root=createRoot(document.getElementById('studio'))
const draft='ds-studio-draft'
async function api(action,body){
 const r=await fetch('/api/studio?action='+action,{cache:'no-store',method:body?'POST':'GET',headers:{'x-editor':'1','Content-Type':'application/json'},body:JSON.stringify(body)})
 const result=await r.json().catch(()=>({error:'Request failed. Check upload size or deployment.'}))
 if(!r.ok)throw Object.assign(new Error(result.error),{status:r.status})
 return result
}
async function logout(){
 await api('logout',{})
 location.replace('/admin')
}
const encode=bytes=>{let s='';for(const b of new Uint8Array(bytes))s+=String.fromCharCode(b);return btoa(s)}
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
async function start(){
 try{
  const initial=await api('session')
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(initial.draftKey.slice(0,32)),'AES-GCM',false,['encrypt','decrypt'])
  delete initial.draftKey
  async function save(content,id,live){
   const data=JSON.stringify({content,id})
   if(new Blob([data]).size>3500000)throw Error('Publish fewer or smaller images at a time (2.5 MB total).')
   if(live){
    const result=await api('publish',{content,id})
    localStorage.removeItem(draft)
    return result
   }
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(data))
   localStorage.setItem(draft,encode(iv)+'.'+encode(sealed))
   return {id}
  }
  async function restore(){
   const [iv,body]=localStorage.getItem(draft).split('.')
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},key,decode(body))
   const saved=JSON.parse(new TextDecoder().decode(bytes))
   if(saved.id!==initial.id&&!confirm('GitHub has changed. Review this older draft carefully before publishing over the latest version.'))return
   return saved.content
  }
  const online={save,logout,restore,history:id=>api('history'+(id?'&id='+id:''))}
  root.render(<Editor initial={initial} githubReady={false} online={online}/>)
 }catch(e){
  if(e.status!==401){document.querySelector('[role=alert]').textContent=e.message;return}
  const form=document.querySelector('form')
  form.hidden=false
  form.onsubmit=async event=>{
   event.preventDefault()
   const button=form.querySelector('button')
   button.disabled=true
   try{await api('login',Object.fromEntries(new FormData(form)));location.replace('/admin')}
   catch(e){document.querySelector('[role=alert]').textContent=e.message;button.disabled=false}
  }
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
start()
