'use client'
import {useState,useEffect} from 'react'
import Site from './site'
import base from './content.json'
import {ChevronUp,ChevronDown,Copy,Trash2,Eye,EyeOff} from 'lucide-react'
const slugify=(s:string)=>s.toLowerCase().replace(/[^a-z0-9-]+/g,'-')
const layouts=['Profile','Columns','Rows','Text','Gallery','Article','CV','Featured'],types=['Topic','Entry','Text','Image','Button','Link','Social','Divider','Heading','Quote']
const icons=['','File','Network','Layers','Book','Code','Globe','Education','Mail','Github','Linkedin','WhatsApp']
const names:any={menu:"Dropdown name",category:"Gallery category",group:"Navigation placement",nav:'Navigation link label (optional)',id:'Section ID',title:'Title',more:'Expand label',alt:'Image description',detail:'Expandable text',link:'Link label',label:'Label',image:'Image URL',url:'Destination URL',slug:'Page URL',type:'Element',admin:'Admin link label'}
export default function Editor({initial,githubReady,localMode=false,online}:{initial:any,githubReady:boolean,localMode?:boolean,online?:any}){
 const [c,set]=useState<any>(initial.content),[id,version]=useState(initial.id),[n,page]=useState(0),[status,note]=useState(initial.live?(localMode?'Local version':'Published'):'Draft'),[preview,show]=useState(false),[busy,lock]=useState(false),[history,list]=useState<any[]>([]),[dirty,mark]=useState(false)
 const p=c.pages[n],api='/api/content'
 useEffect(()=>{function warn(e:BeforeUnloadEvent){if(dirty)e.preventDefault()}window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty])
 function change(){set({...c});mark(true);note('Unsaved changes')}
 function replace(data:any){
 if(dirty&&!confirm('Replace unsaved changes?'))return
 if(!data?.pages?.length||!data.pages.every((q:any)=>Array.isArray(q.sections)&&q.sections.every((s:any)=>Array.isArray(s.items)&&s.items.every((b:any)=>typeof b.title==='string'||b.title===undefined))))throw Error()
 set(structuredClone(data));page(0);mark(true);note('Loaded for review');list([])
 }
 async function backup(){
 lock(true);note('Preparing ZIP…')
 try{
 const {zipSync,strToU8}=await import('fflate')
 const source:Record<string,string>=await(await fetch('/api/source')).json() as Record<string,string>
 const files:Record<string,Uint8Array>={}
 for(const key in source)files[key]=Uint8Array.from(atob(source[key]),ch=>ch.charCodeAt(0))
 for(const file of Object.keys(await import('../records.json').then(r=>r.default))){
 const response=await fetch(file.slice(6))
 if(!response.ok)throw Error()
 files[file]=new Uint8Array(await response.arrayBuffer())
 }
 const json=JSON.stringify(c,null,2)
 files['app/content.json']=strToU8(json)
 let total=0
 for(const path of new Set(json.match(/\/media\/[a-f0-9-]{36}/g)||[])){
 const res=await fetch(path)
 if(!res.ok)throw Error()
 const data=new Uint8Array(await res.arrayBuffer())
 total+=data.length
 if(total>100000000)throw Error()
 files['media-backup/'+path.slice(7)+'.'+res.headers.get('content-type')?.split('/')[1]]=data
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([new Uint8Array(zipSync(files,{level:1}))],{type:'application/zip'}));a.download='academic-portfolio.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);note('Exported current editor content')
 }catch{note('Export failed. Check sign-in and media (100 MB limit).')}finally{lock(false)}
 }
 async function sync(published=false){
 lock(true);note('Backing up published version…')
 const label=published?'Published. ':''
 try{
 const r=await fetch('/api/github',{method:'POST',headers:{'x-editor':'1'}})
 const result=await r.json() as {message:string}
 note(label+result.message)
 }catch{note(label+'GitHub backup failed. Retry from the dashboard.')}finally{lock(false)}
 }
 async function save(live:boolean){
 const slugs=new Set(['admin','index','unavailable','login','logout','uploads','api','media','records','live-content','index','404','signin-with-chatgpt','signout-with-chatgpt','callback'])
 for(const q of c.pages){
 if((q===c.pages[0]&&q.slug!=='')||!q.label||slugs.has(q.slug)||(q!==c.pages[0]&&!/^[a-z0-9-]+$/.test(q.slug))||new Set(q.sections.map((s:any)=>s.id)).size!==q.sections.length||q.sections.some((s:any)=>!s.id))return note('Check labels, unique page URLs and section IDs')
 slugs.add(q.slug)
 }
 if(online){
  if(live&&!confirm('Publish to the public GitHub repository and deploy? Hidden entries will also be in the repository.'))return
  lock(true);note(live?'Publishing…':'Saving…')
  try{
   const result=await online.save(c,id,live)
   if(live){version(result.id);set(result.content);list([])}
   mark(false);note(!live?'Draft saved in this browser':result.unchanged?'Already up to date':'Saved to GitHub. Vercel deployment pending.')
  }catch(e:any){note(e.message||'Save failed.')}finally{lock(false)}
  return
 }
 lock(true)
 try{const r=await fetch(api,{method:'POST',headers:{'x-editor':'1','Content-Type':'application/json'},body:JSON.stringify({content:c,id,live})})
 if(r.status===409)return note('Another tab saved changes. Export yours before refreshing.')
 if(!r.ok){note(localMode?'Check page URLs, internal links and uploads. Sign in again if needed.':'Save failed.');return}
 version((await r.json() as {id:number}).id);mark(false);note(live?(localMode?'Local build ready. Release through GitHub.':'Published'):'Draft saved');list([])
 if(live && githubReady)await sync(true)
 }catch{note('Save failed. Check your connection and sign-in.')}finally{lock(false)}
 }
 async function upload(o:any,k:string,file?:File){
 if(!file)return
 if(online){
  if(file.size>2500000)return note('Choose a file under 2.5 MB.')
  const reader=new FileReader()
  reader.onload=()=>{o[k]=reader.result;change()}
  reader.onerror=()=>note('Cannot read file.')
  reader.readAsDataURL(file);return
 }
 if(file.size>1e7)return note('Choose a file under 10 MB')
 lock(true)
 try{const r=await fetch(api,{method:'POST',headers:{'x-editor':'1'},body:file});if(!r.ok)throw Error()
 o[k]=(await r.json() as {url:string}).url;change()}catch{note('Upload failed. Check file type and size.')}finally{lock(false)}
 }
 function field(o:any,k:string,options?:string[]){
 const props={value:o[k]||'',onChange:(e:any)=>{o[k]=['slug','id'].includes(k)?slugify(e.target.value):e.target.value;change()}}
 return <label key={k}>{names[k]||k}{options?<select {...props}>{options.map(a=><option key={a} value={a}>{a||(k==='group'?'Main navigation':'None')}</option>)}</select>:['text','detail','description'].includes(k)?<textarea rows={4} {...props}/>:<input type={['accent','background'].includes(k)?'color':'text'} {...props}/>}
 {['image','logo','url'].includes(k)&&<input aria-label="Upload file" type="file" accept={'image/webp,image/jpeg,image/png,image/gif'+(k==='url'?',application/pdf':'')} onChange={e=>upload(o,k,e.target.files?.[0])}/>}</label>
 }
 function controls(arr:any[],i:number){
 const a=arr[i],pages=arr===c.pages
 function move(d:number){arr.splice(i,1);arr.splice(i+d,0,a);if(pages)page(i+d);change()}
 return <div className="tools">
 <button title="Move up" disabled={i<=(pages?1:0)} onClick={()=>move(-1)}><ChevronUp/></button>
 <button title="Move down" disabled={i===arr.length-1} onClick={()=>move(1)}><ChevronDown/></button>
 <button title="Duplicate" onClick={()=>{const b=structuredClone(a);if(pages)b.slug+='-copy';else if(a.items)b.id+='-copy';arr.splice(i+1,0,b);if(pages)page(i+1);change()}}><Copy/></button>
 <button onClick={()=>{a.hidden=!a.hidden;change()}}>{a.hidden?<EyeOff/>:<Eye/>}{a.hidden?'Hidden':'Visible'}</button>
 <button title="Delete" onClick={()=>{if(confirm('Remove this item?')){arr.splice(i,1);if(pages)page(0);change()}}}><Trash2/></button></div>
 }
 async function load(num?:any){
 if(online){
  try{const result=await online.history(num);if(num)replace(result.content);else list(result)}
  catch{note('Unable to load GitHub history.')}return
 }
 try{if(num===0)return replace(base)
 const result:any=await(await fetch(api+(num?'?id='+num:''))).json()
 if(num)replace(result.content);else list([...result,{id:0}])}catch{note('Unable to load history')}
 }
 return <div className="studio"><div className="bar"><strong>Portfolio studio</strong><span role="status">{status}</span><button onClick={()=>show(!preview)}>{preview?'Edit':'Preview'}</button><button disabled={busy} onClick={()=>save(false)}>Save draft</button><button className="primary" disabled={busy} onClick={()=>save(true)}>{localMode?'Build locally':'Publish'}</button><a href="/" target="_blank">{localMode?'Local preview':'View site'}</a>{online&&<button onClick={async()=>{try{await online.logout()}catch{note('Sign out failed. Retry.')}}}>Sign out</button>}{localMode&&<form method="post" action="/logout"><button type="submit">Sign out</button></form>}</div>
 {preview?<Site c={c} index={n}/>:<div className="desk"><fieldset disabled={busy}><details><summary>Site settings</summary>{['name','brand','logo','menu','title','description','accent','background','footer','version','admin'].map(k=>field(c,k))}{field(c,'font',['Serif','Sans'])}</details>
 <details><summary>History & backups</summary>
 <button onClick={()=>load()}>Load history</button>{history.map(v=><button key={v.id} onClick={()=>load(v.id)}>{v.id?'Restore '+(v.live?'published':'draft')+' · '+new Date(v.stamp).toLocaleString():'Restore original'}</button>)}
 <p>Review a restored version before publishing it.</p>
 <a download="content.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(c,null,2))}>Export content.json</a>
 <label>Import content<input type="file" accept=".json" onChange={async e=>{try{replace(JSON.parse(await e.target.files![0].text()))}catch{note('Invalid backup')}}}/></label>
 <p>Import a previous app/content.json to restore it. Review before publishing.</p></details>
 {online?<details open><summary>Online publishing</summary>
 <p>Save draft keeps an encrypted copy in this browser. Publish commits to public GitHub and starts a Vercel deployment. Hidden items remain in Git history.</p>
 <button onClick={async()=>{try{const saved=await online.restore();if(saved)replace(saved)}catch{note('No readable draft in this browser.')}}}>Restore browser draft</button>
 <a href="https://github.com/dsdipu/portfolioV2/commits/main/" target="_blank" rel="noreferrer">Release history</a></details>:localMode?<details><summary>Local publishing</summary><p>Drafts stay on this device. Build locally updates the project files and local preview. Only a release through GitHub changes the public site.</p><a href="https://github.com/dsdipu/portfolioV2/commits/main/" target="_blank" rel="noreferrer">Release history</a></details>:<> <details><summary>GitHub versions</summary><p>Publishing backs up code and published content to the public research-portfolio branch when configured. Drafts stay private. Media uploads stay in Sites storage.</p>{githubReady?<button onClick={()=>sync()}>Back up published site now</button>:<p>GitHub auto-backup is off. Publishing updates Sites. Vercel uses the released GitHub version.</p>}<a href="https://github.com/dsdipu/portfolioV2/commits/main/" target="_blank">Release history</a><p>To enable automatic backups, configure the Sites secret PORTFOLIO_GITHUB_TOKEN with Contents read and write access restricted to dsdipu/portfolioV2.</p></details>
 <button onClick={backup}>Download GitHub ZIP</button><p>Includes current edits, code, media and GitHub instructions in GITHUB.md.</p>
</>}
 <h3>Pages</h3>{c.pages.map((q:any,j:number)=><button className={j===n?'primary':''} key={j} onClick={()=>page(j)}>{q.label||'Untitled'} {q.hidden?'(hidden)':''}</button>)}
 <button onClick={()=>{page(c.pages.length);c.pages.push({slug:'page-'+Date.now(),label:'New page',sections:[]});change()}}>+ New page</button>
 </fieldset><fieldset key={n} disabled={busy}><h3>{p.label}</h3>{n>0&&controls(c.pages,n)}{field(p,'label')}{n>0&&field(p,'slug')}{n>0&&field(p,'group',['','Explore','Unlisted'])}
 <h3>Sections</h3>{p.sections.map((s:any,i:number)=><details key={i}><summary>{s.title||s.layout} {s.hidden?'(hidden)':''}</summary>{controls(p.sections,i)}{field(s,'layout',layouts)}
 {['title','id','nav',...(s.layout==='Profile'?['label','subtitle','location','image','alt']:s.layout==='Featured'?['label','subtitle','image','alt']:[]),'text'].map(k=>field(s,k))}
  {s.id==='contact'&&<><button onClick={()=>{s.formEnabled=!s.formEnabled;change()}}>{s.formEnabled?'Hide contact form':'Show contact form'}</button>{s.formEnabled&&field(s,'formTitle')}</>}<h3>Elements</h3>{s.items.map((b:any,j:number)=><details key={j}><summary>{b.title||b.type} {b.hidden?'(hidden)':''}</summary>{controls(s.items,j)}{field(b,'type',types)}{b.type!=='Divider'&&<>{field(b,'title')}{field(b,'icon',icons)}{(!['Button','Link','Social'].includes(b.type))&&['label','text','detail','more','image','alt','link',...(s.layout==='Gallery'?['category']:[])].map(k=>field(b,k))}{field(b,'url')}</>}</details>)}
 <button onClick={()=>{s.items.push({type:s.layout==='Gallery'?'Entry':'Text',title:'New element'});change()}}>+ Add element</button></details>)}
 <button className="primary" onClick={()=>{p.sections.push({layout:'Text',id:'section-'+Date.now(),title:'New section',items:[]});change()}}>+ Add section</button></fieldset></div>}</div>
}
