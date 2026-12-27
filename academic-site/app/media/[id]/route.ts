import {env} from 'cloudflare:workers'
export async function GET(req:Request){
 const obj=await env.BUCKET!.get(new URL(req.url).pathname.split('/').pop()!)
 return obj?new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType||'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}}):new Response(null,{status:404})
}
