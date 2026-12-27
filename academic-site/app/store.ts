import {env} from 'cloudflare:workers'
import initial from './content.json'
import {requireChatGPTUser} from './chatgpt-auth'
export const db=()=>env.DB!
export async function read(publicOnly=true,id=0){
 const stmt=db().prepare('SELECT * FROM versions WHERE '+(id?'id=?':publicOnly?'live=1':'1')+' ORDER BY id DESC LIMIT 1')
 const row=await (id?stmt.bind(id):stmt).first<{body:string,id:number,live:number}>()
 return row?{content:JSON.parse(row.body),id:row.id,live:row.live}:{content:initial,id:0,live:1}
}
export async function allowed(claim=false){
 const {userId}=await requireChatGPTUser('/admin')
 if(claim)await db().prepare('INSERT OR IGNORE INTO admins(id,uid) VALUES(1,?)').bind(userId).run()
 return (await db().prepare('SELECT uid FROM admins WHERE id=1').first('uid'))===userId
}
