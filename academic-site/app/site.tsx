'use client'
import {useState,useRef,useEffect} from 'react'
import {ChevronDown,ChevronLeft,ChevronRight,Maximize2,MapPin,Mail,FileText,Network,Layers,GraduationCap,Menu,X,BookOpen,CodeXml,Globe,Plus} from 'lucide-react'
const icons:any={Mail,File:FileText,Network,Layers,Book:BookOpen,Code:CodeXml,Globe,Education:GraduationCap}
function Icon({name}:{name:string}){
 if(name==='WhatsApp')return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#088957" strokeWidth="1.7"><path d="M5.2 18.3a9.7 9.7 0 1 1 3.3 2.4L3 22l1.7-5.2"/><path fill="#088957" stroke="none" d="M8 6.6q.7-.5 1.4.2l1.2 2.8q.1.6-.9 1.6 1.3 2.3 3.8 3.3l1.2-1.4q.4-.3.9 0l2.4 1.2q.4 2-1.8 3-2.3.8-6.3-2.4T7 8z"/></svg>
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
function Gallery({items}:{items:any[]}){
 const [filter,choose]=useState('All'),[selected,show]=useState(0)
 const visible=items.filter(b=>!b.hidden)
 const categories=Array.from(new Set<string>(visible.map(b=>b.category).filter(Boolean)))
 const entries=visible.filter(b=>filter==='All'||b.category===filter)
 const current=entries[selected]
 const modal=useRef<HTMLDialogElement>(null)
 function turn(by:number){show(x=>(x+by+entries.length)%entries.length)}
 return <>{categories.length>0&&<div className="filters" aria-label="Filter gallery">{['All',...categories].map(name=><button key={name} aria-pressed={name===filter} onClick={()=>{choose(name);show(0)}}>{name}</button>)}</div>}
 <div className="collection">{entries.map((b,i)=>b.type!=='Entry'&&b.type!=='Image'?block(b,i):<article key={i}>{b.image&&<button className="zoom" aria-label={'Enlarge '+b.title} onClick={()=>{show(i);modal.current?.showModal()}}><img loading="lazy" src={safe(b.image)} alt={b.alt||b.title}/><Maximize2 size={18}/></button>}<div className="caption">{b.label&&<small>{b.label}</small>}<h3>{b.title}</h3>{b.text&&<p>{b.text}</p>}{b.detail&&<details><summary>{b.more||'Read more'} <Plus size={16}/></summary><p>{b.detail}</p></details>}{b.url&&<a className="Link" href={safe(b.url)}>{b.link||b.title}</a>}</div></article>)}</div>
 <dialog ref={modal} aria-label="Image viewer" onClick={e=>{if(e.target===modal.current)modal.current.close()}} onKeyDown={e=>{if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)}}>
 {current&&<><div className="viewerbar"><strong>{current.title}</strong><button aria-label="Close" onClick={()=>modal.current?.close()}><X/></button></div><img src={safe(current.image)} alt={current.alt||current.title}/><div className="viewerbar"><button aria-label="Previous image" onClick={()=>turn(-1)}><ChevronLeft/></button><a href={safe(current.image)} target="_blank" rel="noreferrer">Open full image</a><button aria-label="Next image" onClick={()=>turn(1)}><ChevronRight/></button></div></>}
 </dialog></>
}
function Article({section:s,c}:{section:any,c:any}){
 return <article className="reading"><a className="back" href="/writing"><BookOpen size={18}/> Writing & resources</a><h1>{s.title}</h1><div className="byline">{s.text||c.name}</div>
 {s.items.map((b:any,i:number)=>b.hidden?null:b.type==='Quote'?<blockquote key={i}>{b.text}</blockquote>:b.type==='Heading'?<h2 key={i}>{b.title}</h2>:b.type==='Text'?<p key={i}>{b.text}</p>:block(b,i))}</article>
}
function Resume({c,s}:{c:any,s:any}){
 const visible=(xs:any[]=[])=>xs.filter(x=>!x.hidden)
 const get=(slug:string,id:string)=>visible(c.pages).find(p=>p.slug===slug)?.sections.find((a:any)=>!a.hidden&&a.id===id)
 const list=(slug:string,id:string)=>visible(get(slug,id)?.items)
 const person=get('','about')
 const sections=[
 ['Education',list('profile','education')],
 ['Research interests',list('','research')],
 ['Leadership & teaching',[...list('experience','leadership'),...list('experience','mentoring')]],
 ['Selected distinctions',list('achievements','credentials').filter(x=>x.category==='Academic'||x.category==='Competitions')],
 ['Software projects',list('projects','work')],
 ['Skills',list('profile','skills')],
 ['Languages',list('profile','languages')]
 ] as [string,any[]][]
 return <article className="resume"><div className="cvbar">{s.title}<button className="Button" onClick={()=>window.print()}><FileText size={18}/>{s.text}</button></div>
 <h1>{c.name}</h1><p>{person?.label} · {person?.subtitle}</p><div className="cvlinks">{list('','contact').concat(list('','about').filter(b=>b.type==='Social')).map((b,i)=><a href={safe(b.url)} key={i}>{b.title}</a>)}</div>
 {sections.map(([title,items])=>items.length>0&&<section key={title}><h2>{title}</h2>{items.map((b,i)=><div className="cvrow" key={i}><strong>{b.title}</strong>{b.label&&<span> · {b.label}</span>}{b.text&&<p>{b.text}</p>}</div>)}</section>)}</article>
}
export default function Site({c,index=0}:{c:any,index?:number}){
 const [open,set]=useState(false),[active,select]=useState('')
 const page=c.pages[index]
 const [more,expand]=useState(false)
 const menu=useRef<HTMLDivElement>(null)
 useEffect(()=>{function close(e:Event){if(!menu.current?.contains(e.target as Node))expand(false)}
 function hash(){select(location.hash.slice(1))}
 hash();window.addEventListener('hashchange',hash);document.addEventListener('pointerdown',close)
 return ()=>{document.removeEventListener('pointerdown',close);window.removeEventListener('hashchange',hash)}},[])
 const links=c.pages.flatMap((p:any,j:number)=>p.hidden||p.group==='Unlisted'?[]:[{name:p.label,href:'/'+p.slug,id:'',j},...p.sections.filter((s:any)=>s.nav&&!s.hidden).map((s:any)=>({name:s.nav,href:(j===index?'':'/'+p.slug)+'#'+s.id,id:s.id,j}))])
 const grouped=(l:any)=>!!c.pages[l.j].group
 const navLink=(l:any)=><a key={l.href} className={l.id==='contact'?'contactLink':index===l.j&&(active===l.id||(!l.id&&!links.some((v:any)=>v.j===index&&v.id===active)))?'current':''} onClick={()=>{select(l.id);set(false);expand(false)}} href={l.href}>{l.id==='contact'&&<Mail size={17}/>}{l.name}</a>
 return <div className="site" style={{'--dark':c.background,'--accent':c.accent,'--heading':c.font==='Serif'?'Georgia,serif':'DM, sans-serif'} as any}>
 <header><div className="wrap top"><a className="brand" href="/">{c.logo?<img src={safe(c.logo)} alt={c.brand}/>:c.brand}</a><button className="toggle" aria-expanded={open} aria-label="Menu" onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button>
 <nav className={open?'open':''} onKeyDown={e=>{if(e.key==='Escape'){expand(false);set(false)}}}>
 {links.filter((l:any)=>!grouped(l)&&l.id!=='contact').map(navLink)}
 {links.some(grouped)&&<div className="explore" ref={menu}><button aria-expanded={more} onClick={()=>expand(!more)} className={page.group?'chosen':''}>{c.menu||'Explore'} <ChevronDown size={16}/></button>{more&&<div className="dropdown">{links.filter(grouped).map(navLink)}</div>}</div>}
 {links.filter((l:any)=>!grouped(l)&&l.id==='contact').map(navLink)}</nav></div></header>
 <main>{page.sections.map((s:any,i:number)=>s.hidden?null:s.layout==='CV'?<Resume key={i} c={c} s={s}/>:s.layout==='Article'?<Article key={i} section={s} c={c}/>:s.layout==='Profile'?<section key={i} id={s.id} className="hero">
 <div className="wrap intro"><div className="bio"><div className="role">{s.label}</div><h1>{s.title.split(' ').slice(0,-1).join(' ')} <em>{s.title.split(' ').pop()}</em></h1>{s.subtitle&&<div className="uni"><GraduationCap/>{s.subtitle}</div>}<p>{s.text}</p><div className="actions">{s.items.map(block)}</div></div>
 {s.image&&<div className="frame"><div className="orbit"/><div className="orbit second"/><img className="portrait" src={safe(s.image)} alt={s.alt}/>{s.location&&<div className="location"><MapPin size={18}/>{s.location}</div>}</div>}</div></section>:<section className={'area '+s.layout+(i===0?' lead':'')} key={i} id={s.id}><div className="wrap">{s.title&&(i===0?<h1>{s.title}</h1>:<h2>{s.title}</h2>)}{s.text&&<p>{s.text}</p>}{s.layout==='Gallery'?<Gallery items={s.items}/>:<div className="blocks">{s.items.map(block)}</div>}</div></section>)}</main>
 <footer><div className="wrap footlinks">{c.pages.map((p:any,i:number)=>!p.hidden&&p.group!=='Unlisted'&&<a key={i} href={'/'+p.slug}>{p.label}</a>)}</div><div className="wrap"><span>{c.footer}</span><span className="release">v{c.version||"4.0.0"}</span><a href="/admin">{c.admin}</a></div></footer></div>
}
