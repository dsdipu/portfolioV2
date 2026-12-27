const fs=require('node:fs'), crypto=require('node:crypto')
const readline=require('node:readline/promises')
const {Writable}=require('node:stream')
const {stdin,stdout}=process
let muted=false
const out=new Writable({write(data,enc,done){if(!muted)stdout.write(data);done()}})
async function setup(){
 if(!stdin.isTTY)throw Error('Use an interactive terminal to set credentials.')
 const rl=readline.createInterface({input:stdin,output:out,terminal:true,historySize:0})
 try{
  if(fs.existsSync('.env')&&(await rl.question('Replace local admin credentials? Type YES to confirm: '))!=='YES')return
  const name=(await rl.question('Admin username: ')).trim()
  if(!/^[a-zA-Z0-9_.@-]{3,64}$/.test(name))throw Error('Use 3 to 64 letters, digits, dots, @, hyphens or underscores.')
  async function secret(prompt){stdout.write(prompt);muted=true;try{return await rl.question('')}finally{muted=false;stdout.write('\n')}}
  const pass=await secret('Password (12 or more characters, hidden): ')
  if(pass.length<12||pass.length>256)throw Error('Use between 12 and 256 characters.')
  if(await secret('Repeat password: ')!==pass)throw Error('Passwords do not match.')
  const salt=crypto.randomBytes(16).toString('hex')
  const key=crypto.scryptSync(pass,salt,64,{N:131072,r:8,p:1,maxmem:256*1024*1024})
  const lines=fs.existsSync('.env')?fs.readFileSync('.env','utf8').split(/\r?\n/).filter(s=>s&&!/^ADMIN_(USERNAME|PASSWORD|PASSWORD_HASH)=/.test(s)):[]
  lines.push('ADMIN_USERNAME='+name,'ADMIN_PASSWORD_HASH='+salt+':'+key.toString('hex'))
  const tmp='.env.'+crypto.randomUUID()
  fs.writeFileSync(tmp,lines.join('\n')+'\n',{mode:0o600,flag:'wx'})
  fs.renameSync(tmp,'.env')
  console.log('Local admin configured. Start or restart with npm start.')
 }finally{rl.close()}
}
setup().catch(e=>{console.error(e.message);process.exitCode=1})
