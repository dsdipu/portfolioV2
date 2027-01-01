'use client'
import {useState,useRef,useEffect} from 'react'
import {ArrowUp,Moon,Sun,ChevronDown,ChevronLeft,ChevronRight,Maximize2,MapPin,Mail,FileText,Network,Layers,GraduationCap,Menu,X,BookOpen,CodeXml,Globe,Plus} from 'lucide-react'
const icons:any={Mail,File:FileText,Network,Layers,Book:BookOpen,Code:CodeXml,Globe,Education:GraduationCap}
function Icon({name}:{name:string}){
 if(name==='WhatsApp')return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#088957" strokeWidth="1.7"><path d="M5.2 18.3a9.7 9.7 0 1 1 3.3 2.4L3 22l1.7-5.2"/><path fill="#088957" stroke="none" d="M8 6.6q.7-.5 1.4.2l1.2 2.8q.1.6-.9 1.6 1.3 2.3 3.8 3.3l1.2-1.4q.4-.3.9 0l2.4 1.2q.4 2-1.8 3-2.3.8-6.3-2.4T7 8z"/></svg>
 const Tag=icons[name]
 if(Tag)return <Tag strokeWidth={1.65} aria-hidden/>
 if(name==='Github'||name==='Linkedin')return <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">{name==='Github'?<path d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.2.8-1.5-2.7-.3-5.4-1.3-5.4-5.8 0-1.3.4-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.4 3.3 1.2a11 11 0 0 1 6 0c2.3-1.6 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.4 5.8.5.4.9 1.1.9 2.2v3.2c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7"/>:<path fillRule="evenodd" d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2M4.3 9v10.7h3.2V9zm1.6-5.4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8M10 9v10.7h3.3V14c0-3.2 3.7-3.3 3.7 0v5.7h3.3v-6.6c0-5.6-5.4-5.1-7.1-2.8V9z"/>}</svg>
 return null
}
function safe(url=''){if(/^data:(image\/(jpeg|png|webp|gif)|application\/pdf);base64,/i.test(url))return url;return /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(url)?url:undefined}
function block(b:any,i:number){
 if(b.hidden)return null
 const icon=<Icon name={b.icon}/>
 if(['Button','Social','Link'].includes(b.type))return <a key={i} className={b.type} aria-label={b.title} title={b.title} href={safe(b.url)}>{icon}{b.type!=='Social'&&b.title}</a>
 if(b.type==='Divider')return <hr key={i}/>
 return <article key={i}>{b.image&&<img src={safe(b.image)} alt={b.alt||''}/>}{b.icon&&<span className="symbol">{icon}</span>}{b.label&&<small>{b.label}</small>}{b.title&&<h3>{b.title}</h3>}{b.text&&<p>{b.text}</p>}{b.detail&&<details><summary>{b.more||'Read more'} <Plus size={16}/></summary><p>{b.detail}</p></details>}{b.url&&<a className="Link" href={safe(b.url)}>{b.link||b.url}</a>}</article>
}
function Featured({s,home=false}:{s:any,home?:boolean}){
 const site=s.items.find((b:any)=>b.type==='Button'&&!b.hidden)
 return <section className={'showcase'+(home?' compact':'')} id={home?'featured-project':s.id}><div className="wrap"><div className="feature-copy">
 <div className="role">{s.label}</div>
 {home?<h2>{s.title}</h2>:<h1>{s.title}</h1>}
 <p>{s.text}</p>
 {s.subtitle&&<div className="stack">{s.subtitle.split(' · ').map((v:string,i:number)=><span key={i}>{v}</span>)}</div>}
 <div className="feature-links">{s.items.map(block)}</div>
 </div>
 {s.image&&<a className="window" href={safe(site?.url)} aria-label={'Open '+s.title}><span aria-hidden="true"><i/><i/><i/></span><img src={safe(s.image)} alt={s.alt}/></a>}
 </div></section>
}
function ContactForm({section:s}:{section:any}){
 const [status,note]=useState('')
 const mail=s.items.find((b:any)=>!b.hidden&&b.url?.startsWith('mailto:'))?.url
 const wa=s.items.find((b:any)=>!b.hidden&&b.url?.startsWith('https://wa.me/'))?.url
 if(!mail&&!wa)return null
 function send(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  const values=new FormData(form)
  const name=String(values.get('sender')).trim(),email=String(values.get('reply')).trim(),message=String(values.get('message')).trim()
  if(!name||!message){note('Please include your name and a message.');return}
  const action=((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)?.value
  const body=message+'\n\n'+name+(email?'\n'+email:'')
  const encoded=encodeURIComponent(body)
  if(action==='copy'){navigator.clipboard?.writeText(body).then(()=>note('Message copied.')).catch(()=>note('Select your message to copy it manually.'));return}
  if(action==='wa'||!mail){
    window.open(wa+'?text='+encoded,'_blank','noopener,noreferrer')
    note('Finish sending in WhatsApp. If it didn’t open, copy your message.')
  }else{
    window.location.href=mail+'?subject='+encodeURIComponent('Portfolio message from '+name)+'&body='+encoded
    note('Finish sending in your email app. If it didn’t open, copy your message.')
  }
 }
 return <form className="contactForm" onSubmit={send} onInput={()=>note('')}>
 <h3>{s.formTitle||'Write a message'}</h3>
 <div className="formpair"><label>Your name<input name="sender" autoComplete="name" maxLength={70} required/></label>
 <label>Email <span>(optional)</span><input type="email" name="reply" maxLength={120} autoComplete="email"/></label></div>
 <label>Message<textarea name="message" required rows={4} maxLength={700} placeholder="What would you like to discuss?"/></label>
 <div className="compose">{mail&&<button type="submit" value="mail" className="Button"><Mail size={18}/>Open email</button>}{wa&&<button type="submit" value="wa" className="wa"><Icon name="WhatsApp"/>Open WhatsApp</button>}<button type="submit" value="copy">Copy message</button></div>
 <p role="status">{status||'Your draft opens in the app you choose. Review it there and press Send.'}</p></form>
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
 <div className="collection">{entries.map((b,i)=>b.type!=='Entry'&&b.type!=='Image'?block(b,i):<article key={i}>{b.image&&<button className="zoom" aria-label={'Enlarge '+b.title} onClick={()=>{show(i);modal.current?.showModal()}}><img loading="lazy" src={safe(b.image)} alt={b.alt||b.title}/><Maximize2 size={18}/></button>}<div className="caption">{b.label&&<small>{b.label}</small>}<h3>{b.title}</h3>{b.text&&<p>{b.text}</p>}{b.detail&&<details><summary>{b.more||'Read more'} <Plus size={16}/></summary><p>{b.detail}</p></details>}{b.url&&<a className="Link" href={safe(b.url)}>{b.link||b.title}</a>}{b.sourceUrl&&<a className="Link" href={safe(b.sourceUrl)}>Source code</a>}</div></article>)}</div>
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
 ['Software projects',[...visible(c.pages.find((p:any)=>p.slug==='projects'&&!p.hidden)?.sections).filter(x=>x.layout==='Featured').map(x=>({...x,label:x.subtitle})),...list('projects','work')]],
 ['Skills',list('profile','skills')],
 ['Languages',list('profile','languages')]
 ] as [string,any[]][]
 return <article className="resume"><div className="cvbar">{s.title}<button className="Button" onClick={()=>window.print()}><FileText size={18}/>{s.text}</button></div>
 <h1>{c.name}</h1><p>{person?.label} · {person?.subtitle}</p><div className="cvlinks">{list('','contact').concat(list('','about').filter(b=>b.type==='Social')).map((b,i)=><a href={safe(b.url)} key={i}>{b.title}</a>)}</div>
 {sections.map(([title,items])=>items.length>0&&<section key={title}><h2>{title}</h2>{items.map((b,i)=><div className="cvrow" key={i}><strong>{b.title}</strong>{b.label&&<span> · {b.label}</span>}{b.text&&<p>{b.text}</p>}</div>)}</section>)}</article>
}
function visibleFeatured(c:any){
 return c.pages.find((p:any)=>p.slug==='projects'&&!p.hidden)?.sections.find((s:any)=>s.layout==='Featured'&&!s.hidden)
}
export default function Site({c,index=0}:{c:any,index?:number}){
 const [open,set]=useState(false),[active,select]=useState('')
 const page=c.pages[index]
 const featured=visibleFeatured(c)
 const [dark,theme]=useState(false)
 useEffect(()=>{try{theme(localStorage.getItem('ds-theme')==='dark')}catch{}},[])
 const switchTheme=()=>{theme(!dark);try{localStorage.setItem('ds-theme',dark?'light':'dark')}catch{}}
 const top=useRef<HTMLElement>(null)
 function toTop(){
  const clean=location.pathname+location.search
  if(location.hash)history.replaceState(history.state,'',clean)
  select('');top.current?.focus({preventScroll:true})
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 const [more,expand]=useState(false)
 const menu=useRef<HTMLDivElement>(null)
 useEffect(()=>{function close(e:Event){if(!menu.current?.contains(e.target as Node))expand(false)}
 function hash(){select(location.hash.slice(1))}
 hash();window.addEventListener('hashchange',hash);document.addEventListener('click',close)
 return ()=>{document.removeEventListener('click',close);window.removeEventListener('hashchange',hash)}},[])
 const links=c.pages.flatMap((p:any,j:number)=>p.hidden||p.group==='Unlisted'?[]:[{name:p.label,href:'/'+p.slug,id:'',j},...p.sections.filter((s:any)=>s.nav&&!s.hidden).map((s:any)=>({name:s.nav,href:(j===index?'':'/'+p.slug)+'#'+s.id,id:s.id,j}))])
 const grouped=(l:any)=>!!c.pages[l.j].group
 const navLink=(l:any)=><a key={l.href} className={l.id==='contact'?'contactLink':index===l.j&&(active===l.id||(!l.id&&!links.some((v:any)=>v.j===index&&v.id===active)))?'current':''} onClick={()=>{select(l.id);set(false);expand(false)}} href={l.href}>{l.id==='contact'&&<Mail size={17}/>}{l.name}</a>
 return <div className={dark?'site night':'site'} style={{'--dark':c.background,'--accent':c.accent,'--heading':c.font==='Serif'?'Georgia,serif':'DM, sans-serif'} as any}>
 <header ref={top} tabIndex={-1}><div className="wrap top"><a className="brand" href="/">{c.logo?<img src={safe(c.logo)} alt={c.brand}/>:c.brand}</a><button className="theme" type="button" aria-label={dark?'Switch to light mode':'Switch to dark mode'} onClick={switchTheme}>{dark?<Sun size={20}/>:<Moon size={19}/>}</button><button className="toggle" aria-expanded={open} aria-label="Menu" onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button>
 <nav className={open?'open':''} onKeyDown={e=>{if(e.key==='Escape'){expand(false);set(false)}}}>
 {links.filter((l:any)=>!grouped(l)&&l.id!=='contact').map(navLink)}
 {links.some(grouped)&&<div className="explore" ref={menu}><button aria-expanded={more} onClick={()=>expand(!more)} className={page.group?'chosen':''}>{c.menu||'Explore'} <ChevronDown size={16}/></button>{more&&<div className="dropdown">{links.filter(grouped).map(navLink)}</div>}</div>}
 {links.filter((l:any)=>!grouped(l)&&l.id==='contact').map(navLink)}</nav></div></header>
 <main>{page.sections.map((s:any,i:number)=>s.hidden?null:s.layout==='Featured'?<Featured s={s} key={i}/>:s.layout==='CV'?<Resume key={i} c={c} s={s}/>:s.layout==='Article'?<Article key={i} section={s} c={c}/>:s.layout==='Profile'?<div key={i} className="opening"><section id={s.id} className="hero">
 <div className="wrap intro"><div className="bio"><div className="role">{s.label}</div><h1>{s.title.split(' ').slice(0,-1).join(' ')} <em>{s.title.split(' ').pop()}</em></h1>{s.subtitle&&<div className="uni"><GraduationCap/>{s.subtitle}</div>}<p>{s.text}</p><div className="actions">{s.items.map(block)}</div></div>
 {s.image&&<div className="frame"><div className="orbit"/><div className="orbit second"/><img className="portrait" src={safe(s.image)} alt={s.alt}/>{s.location&&<div className="location"><MapPin size={18}/>{s.location}</div>}</div>}</div></section>{index===0&&featured&&<Featured s={featured} home/>}</div>:<section className={'area '+s.layout+(i===0?' lead':'')} key={i} id={s.id}><div className="wrap">{s.title&&(i===0?<h1>{s.title}</h1>:<h2>{s.title}</h2>)}{s.text&&<p>{s.text}</p>}{s.layout==='Gallery'?<Gallery items={s.items}/>:<div className="blocks">{s.items.map(block)}</div>}{s.formEnabled&&<ContactForm section={s}/>}</div></section>)}</main>
 <footer><div className="wrap footlinks">{c.pages.map((p:any,i:number)=>!p.hidden&&p.group!=='Unlisted'&&<a key={i} href={'/'+p.slug}>{p.label}</a>)}</div><div className="wrap"><span>{c.footer}</span><span className="release">v{c.version||"4.0.0"}</span><a href="/admin">{c.admin}</a><button className="backtop" onClick={toTop} aria-label="Back to top" title="Back to top"><ArrowUp size={21}/></button></div></footer></div>
}
