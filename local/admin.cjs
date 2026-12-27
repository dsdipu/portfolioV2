'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const {execFileSync}=require('node:child_process')
const {promisify}=require('node:util')
const {parseEnv}=require('node:util')
const scrypt=promisify(crypto.scrypt)
process.chdir(path.join(__dirname,'..'))
const config=fs.existsSync('.env')?parseEnv(fs.readFileSync('.env','utf8')):{}
const {ADMIN_USERNAME:name,ADMIN_PASSWORD_HASH:stored}=config
if(!name||!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored||'')){
 console.error('Run npm run setup on this computer before starting the admin server.')
 process.exit(1)
}
const [salt,digest]=stored.split(':')
const port=4173,host='127.0.0.1',origin='http://'+host+':'+port
const sessions=new Map(),attempts=[]
const source='academic-site/app/content.json',journal='.local/versions',media='.local/uploads'
for(const dir of [journal,media])fs.mkdirSync(dir,{recursive:true,mode:0o700})
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const write=(file,data)=>{
 const next=file+'.tmp'
 fs.writeFileSync(next,JSON.stringify(data,null,2),{mode:0o600})
 fs.renameSync(next,file)
}
if(!fs.existsSync(journal+'/0.json'))write(journal+'/0.json',{content:read(source),stamp:new Date().toISOString(),id:0,live:1})
const ids=()=>fs.readdirSync(journal).filter(x=>/^\d+\.json$/.test(x)).map(x=>Number(x.split('.')[0])).sort((a,b)=>b-a)
function version(id=ids()[0]){return read(journal+'/'+id+'.json')}
const editor=require('esbuild').buildSync({entryPoints:['local/client.jsx'],bundle:true,platform:'browser',jsx:'automatic',minify:true,write:false,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].contents
const index='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Portfolio studio</title><link rel="icon" href="/ds.png"><link rel="stylesheet" href="/portfolio-v4.css"><script defer src="/studio.js"></script></head><body><div id="studio"></div></body></html>'
const login=message=>fs.readFileSync('local/login.html','utf8').replace('ERROR_MESSAGE',message)
const mime={'.css':'text/css','.js':'text/javascript','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.ttf':'font/ttf','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.pdf':'application/pdf'}
const types={ 'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','application/pdf':'pdf' }
const signatures={png:'89504e470d0a1a0a',jpg:'ffd8ff',gif:'47494638',pdf:'25504446',webp:'52494646'}
async function body(req,max){
 const parts=[];let size=0
 for await(const part of req){size+=part.length;if(size>max)throw RangeError();parts.push(part)}
 return Buffer.concat(parts)
}
function build(content){
 const prev=fs.readFileSync(source)
 const created=[]
 try{
  const refs=new Set(JSON.stringify(content).match(/\/uploads\/[a-f0-9-]{36}\.(?:png|jpg|webp|gif|pdf)/g)||[])
  for(const ref of refs){
   const dest='academic-site/public'+ref
   if(fs.existsSync(dest))continue
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   fs.copyFileSync('.local'+ref,dest,fs.constants.COPYFILE_EXCL)
   created.push(ref)
  }
  write(source,content)
  execFileSync(process.execPath,['build-web.cjs'],{stdio:'pipe',timeout:120000})
 }catch(e){
  fs.writeFileSync(source,prev)
  for(const f of created){fs.rmSync('academic-site/public'+f,{force:true});fs.rmSync('web'+f,{force:true})}
  execFileSync(process.execPath,['build-web.cjs'],{stdio:'pipe',timeout:120000})
  throw e
 }
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','same-origin')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'")
 const reply=(status,value='',type='text/plain; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type});res.end(value)}
 const json=value=>reply(200,JSON.stringify(value),'application/json')
 const redirect=()=>{res.writeHead(303,{Location:'/admin'});res.end()}
 try{
  if(req.headers.host!==host+':'+port)return reply(403)
  const url=new URL(req.url,origin),route=url.pathname
  if(url.origin!==origin||!['POST','GET','HEAD'].includes(req.method))return reply(403)
  const post=req.method==='POST'
  if(post&&req.headers.origin!==origin)return reply(403)
  const token=(req.headers.cookie||'').match(/(?:^|; *)portfolio_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const logged=(sessions.get(token)||0)>Date.now()
  if(post&&route==='/login'){
   while(attempts.length&&attempts[0]<Date.now()-60000)attempts.shift()
   if(attempts.length>=6)return reply(429,login('Please wait a minute and try again.'),mime['.html'])
   attempts.push(Date.now())
   const fields=new URLSearchParams((await body(req,4096)).toString())
   const key=await scrypt(fields.get('password')||'',salt,64,{N:131072,r:8,p:1,maxmem:256*1024*1024})
   if(!crypto.timingSafeEqual(key,Buffer.from(digest,'hex'))||fields.get('username')!==name)return reply(401,login('Check your username and password.'),mime['.html'])
   attempts.length=0
   sessions.clear()
   const id=crypto.randomBytes(32).toString('hex')
   sessions.set(id,Date.now()+8*3600000)
   res.setHeader('Set-Cookie','portfolio_session='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800')
   return redirect()
  }
  if(post&&route==='/logout'){
   sessions.delete(token)
   res.setHeader('Set-Cookie','portfolio_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0')
   return redirect()
  }
  if(route==='/admin'||route==='/admin.html')return reply(200,logged?index:login(''),mime['.html'])
  if(route.startsWith('/api/')||route==='/studio.js'){
   if(!logged)return reply(401)
   if(route==='/studio.js')return reply(200,editor,mime['.js'])
   if(route==='/api/session'&&!post)return json(version())
   if(route!=='/api/content')return reply(404)
   if(!post){
    const number=url.searchParams.get('id')
    if(number!==null)return ids().includes(Number(number))?json(version(Number(number))):reply(404)
    return json(ids().map(id=>{const {stamp,live}=version(id);return {stamp,id,live}}))
   }
   if(req.headers['x-editor']!=='1')return reply(403)
   const type=req.headers['content-type']?.split(';')[0],ext=types[type]
   if(ext){
    const data=await body(req,10000000)
    if(!data.subarray(0,8).toString('hex').startsWith(signatures[ext])||(ext==='webp'&&data.toString('ascii',8,12)!=='WEBP'))return reply(415)
    const key=crypto.randomUUID()+'.'+ext
    fs.writeFileSync(media+'/'+key,data,{mode:0o600,flag:'wx'})
    return json({url:'/uploads/'+key})
   }
   if(type!=='application/json')return reply(415)
   const {id,content,live}=JSON.parse((await body(req,1200000)).toString())
   if(id!==ids()[0])return reply(409)
   if(!Array.isArray(content?.pages)||content.pages[0]?.slug!==''||content.pages.some(p=>typeof p.slug!=='string'||!/^[a-z0-9-]*$/.test(p.slug)||!Array.isArray(p.sections)||p.sections.some(s=>!Array.isArray(s.items))))return reply(400)
   if(live)build(content)
   write(journal+'/'+(id+1)+'.json',{id:id+1,content,stamp:new Date().toISOString(),live:live?1:0})
   return json({id:id+1})
  }
  if(post||!/^\/[a-zA-Z0-9._/-]*$/.test(route)||route.split('/').some(x=>x.startsWith('.')))return reply(404)
  const file='web'+(route==='/'?'/index.html':path.extname(route)?route:route+'.html')
  const target=logged&&/^\/uploads\/[\w-]+\.\w+$/.test(route)&&fs.existsSync('.local'+route)?'.local'+route:file
  if(!mime[path.extname(target)]||!fs.existsSync(target)||!fs.statSync(target).isFile())return reply(404)
  return reply(200,fs.readFileSync(target),mime[path.extname(target)])
 }catch(error){return reply(error instanceof RangeError?413:400,'Check the input and local build.')}
})
server.listen(port,host,()=>console.log('Portfolio studio is ready at '+origin+'/admin'))
