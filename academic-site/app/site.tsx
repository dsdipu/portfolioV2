'use client'
import {useState} from 'react'
import {MapPin,Mail,FileText,Network,Layers,GraduationCap,Menu,X,BookOpen,CodeXml,Globe,Plus} from 'lucide-react'
const icons:any={Mail,File:FileText,Network,Layers,Book:BookOpen,Code:CodeXml,Globe,Education:GraduationCap}
function Icon({name}:{name:string}){
 const Tag=icons[name]
 if(Tag)return <Tag strokeWidth={1.65} aria-hidden/>
 if(name==='Github'||name==='Linkedin')return <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">{name==='Github'?<path d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.2.8-1.5-2.7-.3-5.4-1.3-5.4-5.8 0-1.3.4-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.4 3.3 1.2a11 11 0 0 1 6 0c2.3-1.6 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.4 5.8.5.4.9 1.1.9 2.2v3.2c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7"/>:<path fillRule="evenodd" d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2M4.3 9v10.7h3.2V9zm1.6-5.4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8M10 9v10.7h3.3V14c0-3.2 3.7-3.3 3.7 0v5.7h3.3v-6.6c0-5.6-5.4-5.1-7.1-2.8V9z"/>}</svg>
 return null
}
function safe(url=''){return /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(url)?url:undefined}
function block(b:any,i:number){
 if(b.hidden)return null
 const icon=<Icon name={b.icon}/>
 if(['Button','Social','Link'].includes(b.type))return <a key={i} className={b.type} aria-label={b.title} title={b.title} href={safe(b.url)}>{icon}{b.type!=='Social'&&b.title}</a>
 if(b.type==='Divider')return <hr key={i}/>
 return <article key={i}>{b.image&&<img src={safe(b.image)} alt={b.alt||''}/>}{b.icon&&<span className="symbol">{icon}</span>}{b.label&&<small>{b.label}</small>}{b.title&&<h3>{b.title}</h3>}{b.text&&<p>{b.text}</p>}{b.detail&&<details><summary>{b.more||'Read more'} <Plus size={16}/></summary><p>{b.detail}</p></details>}{b.url&&<a className="Link" href={safe(b.url)}>{b.link||b.url}</a>}</article>
}
export default function Site({c,index=0}:{c:any,index?:number}){
 const [open,set]=useState(false),[active,select]=useState('')
 const page=c.pages[index]
 const links=c.pages.flatMap((p:any,j:number)=>p.hidden?[]:[{name:p.label,href:'/'+p.slug,id:'',j},...p.sections.filter((s:any)=>s.nav&&!s.hidden).map((s:any)=>({name:s.nav,href:(j===index?'':'/'+p.slug)+'#'+s.id,id:s.id,j}))])
 return <div className="site" style={{'--dark':c.background,'--accent':c.accent,'--heading':c.font==='Serif'?'Georgia,serif':'DM, sans-serif'} as any}>
 <header><div className="wrap top"><a className="brand" href="/">{c.logo?<img src={safe(c.logo)} alt={c.brand}/>:c.brand}</a><button className="toggle" aria-expanded={open} aria-label="Menu" onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button>
 <nav className={open?'open':''} onClick={()=>set(false)}>{[...links.filter((l:any)=>l.id!=='contact'),...links.filter((l:any)=>l.id==='contact')].map((l:any,k:number)=><a key={k} className={l.id==='contact'?'contactLink':index===l.j&&active===l.id?'current':''} onClick={()=>select(l.id)} href={l.href}>{l.id==='contact'&&<Mail size={17}/>}{l.name}</a>)}</nav></div></header>
 <main>{page.sections.map((s:any,i:number)=>s.hidden?null:s.layout==='Profile'?<section key={i} id={s.id} className="hero">
 <div className="wrap intro"><div className="bio"><div className="role">{s.label}</div><h1>{s.title.split(' ').slice(0,-1).join(' ')} <em>{s.title.split(' ').pop()}</em></h1>{s.subtitle&&<div className="uni"><GraduationCap/>{s.subtitle}</div>}<p>{s.text}</p><div className="actions">{s.items.map(block)}</div></div>
 {s.image&&<div className="frame"><div className="orbit"/><div className="orbit second"/><img className="portrait" src={safe(s.image)} alt={s.alt}/>{s.location&&<div className="location"><MapPin size={18}/>{s.location}</div>}</div>}</div></section>:<section className={'area '+s.layout+(i===0?' lead':'')} key={i} id={s.id}><div className="wrap">{s.title&&(i===0?<h1>{s.title}</h1>:<h2>{s.title}</h2>)}{s.text&&<p>{s.text}</p>}<div className="blocks">{s.items.map(block)}</div></div></section>)}</main>
 <footer><div className="wrap">{c.footer}<a href="/admin">{c.admin}</a></div></footer></div>
}
