const crypto=require('node:crypto')
const scrypt=require('node:util').promisify(crypto.scrypt)
const path='academic-site/app/content.json'
const repo='https://api.github.com/repos/dsdipu/portfolioV2'
const attempts=new Map()
const eq=(a,b)=>a.length===b.length&&crypto.timingSafeEqual(a,b)
function fail(status,message){throw Object.assign(new Error(message),{httpStatus:status})}
async function github(url,body,method=body?'POST':'GET'){
 const r=await fetch(repo+url,{method,redirect:'error',signal:AbortSignal.timeout(14000),
  headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN.trim(),Accept:'application/vnd.github+json','User-Agent':'portfolio-studio','Content-Type':'application/json'},
  body:body?JSON.stringify(body):undefined})
 if(!r.ok){
  if([409,422].includes(r.status))fail(409,'Refresh to review the latest GitHub version.')
  fail(502,'GitHub request failed ('+r.status+'). Check the token, repository access and branch permissions.')
 }
 return r.json()
}
async function snapshot(id){
 const data=await github('/contents/'+path+'?ref='+id)
 return JSON.parse(Buffer.from(data.content,'base64').toString())
}
const formats={png:'89504e470d0a1a0a',jpeg:'ffd8ff',gif:'47494638',webp:'52494646',pdf:'25504446'}
async function publish({content,id}){
 if(!/^[a-f0-9]{40}$/.test(id)||!Array.isArray(content?.pages)||content.pages[0]?.slug!==''||content.pages[0].hidden)fail(400,'Check the home page.')
 const reserved=new Set(['admin','index','api','login','logout','records','media','uploads','unavailable'])
 for(const page of content.pages){
  if(!/^[a-z0-9-]*$/.test(page.slug)||reserved.has(page.slug)||!page.label||!Array.isArray(page.sections)||page.sections.some(s=>!Array.isArray(s.items)))fail(400,'Check page names and addresses.')
  reserved.add(page.slug)
 }
 const head=await github('/commits/main')
 if(head.sha!==id)fail(409,'The site changed. Export your changes and reload.')
 const uploads=new Map()
 const json=JSON.stringify(content,(k,v)=>{
  if(typeof v!=='string'||!v.startsWith('data:'))return v
  const m=/^data:(?:image\/(png|jpeg|gif|webp)|application\/(pdf));base64,([A-Za-z0-9+/=]+)$/.exec(v)
  if(!m||!['logo','image','url'].includes(k))fail(400,'Unsupported upload.')
  const ext=m[1]||m[2],bytes=Buffer.from(m[3],'base64')
  if(!bytes.subarray(0,8).toString('hex').startsWith(formats[ext])||(ext==='webp'&&bytes.toString('ascii',8,12)!=='WEBP'))fail(400,'Invalid upload format.')
  const file='/uploads/'+crypto.createHash('sha256').update(bytes).digest('hex')+'.'+ext
  uploads.set(file,m[3])
  return file
 },2)
 if(Buffer.byteLength(json)>900000||uploads.size>12)fail(400,'Reduce content or upload fewer files at once.')
 const tree=[{path,type:'blob',mode:'100644',content:json}]
 for(const [file,data] of uploads){
  const blob=await github('/git/blobs',{content:data,encoding:'base64'})
  tree.push({path:'academic-site/public'+file,type:'blob',mode:'100644',sha:blob.sha})
 }
 const next=await github('/git/trees',{base_tree:head.commit.tree.sha,tree})
 if(next.sha===head.commit.tree.sha)return {id,content:JSON.parse(json),unchanged:true}
 const commit=await github('/git/commits',{message:'Publish portfolio from dashboard',tree:next.sha,parents:[id]})
 await github('/git/refs/heads/main',{sha:commit.sha,force:false},'PATCH')
 return {id:commit.sha,content:JSON.parse(json)}
}
function readJson(req){
 try{
  const raw=req.body
  const data=typeof raw==='string'||Buffer.isBuffer(raw)?JSON.parse(raw.toString()):raw
  if(data&&typeof data==='object'&&!Array.isArray(data))return data
 }catch{}
 fail(400,'Invalid JSON request. Reload and try again.')
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const send=(code,value)=>res.status(code).json(value)
 try{
  const {ADMIN_USERNAME:rawUser,ADMIN_PASSWORD_HASH:rawHash,JWT_SECRET:secret,GITHUB_TOKEN:token}=process.env
  const user=rawUser?.trim(),hash=rawHash?.trim()
  if(!user||!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash||'')||!secret||secret.length<32||!token?.trim())fail(503,'Check the four Production environment variables and redeploy.')
  const mac=value=>crypto.createHmac('sha256',secret).update(value).digest('hex')
  const sign=value=>mac('session:'+user+':'+hash+':'+value)
  const post=req.method==='POST',action=req.query.action
  if(!post&&req.method!=='GET')fail(405,'Method not allowed.')
  if(post&&(req.headers.origin!=='https://'+req.headers.host||req.headers['x-editor']!=='1'||req.headers['content-type']?.split(';')[0]!=='application/json'))fail(403,'Invalid request.')
  const cookie=(value,age)=>res.setHeader('Set-Cookie','__Host-portfolio='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age)
  if(post&&action==='logout'){cookie('',0);return send(200,{ok:true})}
  if(post&&action==='login'){
   const ip=req.headers['x-vercel-forwarded-for']||req.socket.remoteAddress
   const now=Date.now()
   for(const [key,v] of attempts)if(v.until<=now)attempts.delete(key)
   const limit=attempts.get(ip)||{count:0,until:now+60000}
   attempts.set(ip,limit)
   if(++limit.count>6)fail(429,'Wait one minute before retrying.')
   const {username,password}=readJson(req)
   if(typeof username!=='string'||typeof password!=='string'||password.length>256)fail(400,'Invalid login form. Refresh and try again.')
   const [salt,digest]=hash.split(':')
   const key=await scrypt(password,salt,64,{N:131072,r:8,p:1,maxmem:256*1024*1024})
   const matches=eq(key,Buffer.from(digest,'hex'))
   const sameUser=username.trim()===user
   if(!matches||!sameUser){
    console.warn(sameUser?'Studio login rejected: password does not match production hash':'Studio login rejected: username does not match production configuration')
    fail(401,'Check your username and password.')
   }
   attempts.delete(ip)
   const value=(now+28800000)+'.'+crypto.randomBytes(16).toString('hex')
   cookie(value+'.'+sign(value),28800)
   return send(200,{ok:true})
  }
  const match=/(?:^|; *)__Host-portfolio=((\d{13})\.[a-f0-9]{32})\.([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')
  if(!match||Number(match[2])<=Date.now()||!eq(Buffer.from(sign(match[1])),Buffer.from(match[3])))fail(401,'Sign in again.')
  if(post&&action==='publish')return send(200,await publish(readJson(req)))
  if(!post&&action==='history'){
   if(req.query.id){
    if(!/^[a-f0-9]{40}$/.test(req.query.id))fail(400,'Invalid revision.')
    return send(200,{content:await snapshot(req.query.id)})
   }
   const list=await github('/commits?sha=main&path='+path+'&per_page=30')
   return send(200,list.map(v=>({id:v.sha,stamp:v.commit.committer.date,live:1})))
  }
  if(!post&&action==='session'){
   const {sha}=await github('/commits/main')
   return send(200,{id:sha,live:1,content:await snapshot(sha),draftKey:mac('browser-drafts:'+user)})
  }
  fail(404,'Unknown action.')
 }catch(e){send(e.httpStatus||502,{error:e.httpStatus?e.message:'Could not reach GitHub. Reload before retrying.'})}
}
