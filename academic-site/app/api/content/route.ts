import {db,allowed,read} from '../../store'
import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 if(!await allowed())return new Response(null,{status:403})
 const id=new URL(req.url).searchParams.get('id')
 return Response.json(id?await read(false,+id): (await db().prepare('SELECT id,stamp,live FROM versions ORDER BY id DESC').all()).results,{headers:{'Cache-Control':'private,no-store'}})
}
export async function POST(req:Request){
 if(req.headers.get('x-editor')!=='1'||!await allowed())return new Response(null,{status:403})
 const mime=req.headers.get('content-type')||''
 if(['image/png','image/jpeg','image/webp','application/pdf','image/gif'].includes(mime)){
 const bytes=await req.arrayBuffer()
 if(bytes.byteLength>10000000)return new Response(null,{status:413})
 const key=crypto.randomUUID()
 await env.BUCKET!.put(key,bytes,{httpMetadata:{contentType:mime}})
 return Response.json({url:'/media/'+key})
 }
 const {content,id,live}=await req.json() as any
 const body=JSON.stringify(content)
 if(body.length>500000||!content.pages?.[0])return new Response(null,{status:400})
 const r=await db().prepare('INSERT INTO versions(body,stamp,live) SELECT ?,?,? WHERE COALESCE((SELECT MAX(id) FROM versions),0)=?').bind(body,new Date().toISOString(),live?1:0,id).run()
 return r.meta.changes?Response.json({id:r.meta.last_row_id}):new Response(null,{status:409})
}
