import {env} from 'cloudflare:workers'
import {allowed,read} from '../../store'
import records from '../../../records.json'
import source from '../../../snapshot.json'
export const dynamic='force-dynamic'
const repo='https://api.github.com/repos/dsdipu/portfolioV2/git/'
const original='e18cd67a7de056a42fd59136194c076d1f48ee3f'
const branch='research-portfolio'
export async function POST(req:Request){
 if(req.headers.get('x-editor')!=='1'||!await allowed())return new Response(null,{status:403})
 const token=env.PORTFOLIO_GITHUB_TOKEN
 if(!token)return Response.json({message:'GitHub backup inactive. Set PORTFOLIO_GITHUB_TOKEN in Sites.'},{status:503})
 async function api(path:string,body?:unknown,method=body?'POST':'GET',allowMissing=false){
  const result=await fetch(repo+path,{method,redirect:'error',headers:{'User-Agent':'dsdipu-portfolio','Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
  if(allowMissing&&result.status===404)return null
  if(!result.ok)throw new Error('GitHub returned '+result.status)
  return await result.json() as any
 }
 try{
  const ref=await api('ref/heads/'+branch,undefined,'GET',true)
  const base=ref?.object.sha||original
  const parent=await api('commits/'+base)
  const {content,id}=await read()
  const tree:any[]=Object.entries(records).map(([file,sha])=>({path:'academic-site/'+file,mode:'100644',type:'blob',sha}))
  for(const [file,data] of Object.entries(source)){
   const path='academic-site/'+file
   const entry={path,mode:'100644',type:'blob'}
   if(/\.(png|webp|ttf|jpg|gif|woff2?)$/i.test(file)){
    const blob=await api('blobs',{encoding:'base64',content:data})
    tree.push({...entry,sha:blob.sha})
   }else{
    const text=file==='app/content.json'?JSON.stringify(content,null,2):new TextDecoder().decode(Uint8Array.from(atob(data),v=>v.charCodeAt(0)))
    tree.push({...entry,content:text})
   }
  }
  const result=await api('trees',{base_tree:parent.tree.sha,tree})
  if(result.sha===parent.tree.sha)return Response.json({message:'GitHub is up to date.'})
  if((await read()).id!==id)return Response.json({message:'Newer publication detected. Retry backup.'},{status:409})
  const commit=await api('commits',{tree:result.sha,parents:[base],message:'Back up academic portfolio · publication '+id})
  if(ref)await api('refs/heads/'+branch,{sha:commit.sha,force:false},'PATCH')
  else await api('refs',{ref:'refs/heads/'+branch,sha:commit.sha})
  return Response.json({message:'GitHub backup saved · '+commit.sha.slice(0,7)})
 }catch(error){
  const message=error instanceof Error&&/^GitHub returned \d+$/.test(error.message)?error.message:'Connection failed'
  return Response.json({message:message+'. GitHub backup incomplete. Retry from the dashboard.'},{status:502})
 }
}
