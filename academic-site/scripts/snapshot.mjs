import {readFileSync,writeFileSync,statSync,readdirSync} from 'node:fs'
const files={}
function add(path){
 if(path==="public/backups"||path==="public/records")return
 if(statSync(path).isDirectory())for(const name of readdirSync(path))add(path+'/'+name)
 else files[path]=readFileSync(path).toString('base64')
}
for(const path of ['app','records.json','db','drizzle','lib','scripts','public','vendor','worker','components','hooks','components.json','.gitignore','.npmrc','package.json','package-lock.json','cloudflare-env.d.ts','vite.config.ts','drizzle.config.ts','tsconfig.json','eslint.config.mjs','next.config.ts','postcss.config.mjs','README.md','GITHUB.md','github-backup.mjs'])add(path)
files['.openai/hosting.json']=Buffer.from(JSON.stringify({d1:'DB',r2:'BUCKET'})).toString('base64')
writeFileSync('snapshot.json',JSON.stringify(files))
