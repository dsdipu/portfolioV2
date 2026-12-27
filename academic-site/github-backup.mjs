import {execFileSync} from 'node:child_process'
import {cpSync,mkdirSync,existsSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const src=fileURLToPath(new URL('.',import.meta.url))
const dir=resolve(src,'../portfolioV2-research')
if(existsSync(dir))throw Error('Use a fresh folder. A portfolioV2-research folder already exists.')
const git=(...args)=>execFileSync('git',args,{cwd:dir,stdio:'inherit'})
mkdirSync(dir)
git('clone','https://github.com/dsdipu/portfolioV2.git','.')
git('switch','-c','research-portfolio','e18cd67a7de056a42fd59136194c076d1f48ee3f')
const dest=resolve(dir,'academic-site')
if(existsSync(dest))throw Error('academic-site already exists')
mkdirSync(dest)
for(const f of readdirSync(src))if(!['.git','.env','.sites-runtime','.wrangler','node_modules','dist'].includes(f))cpSync(resolve(src,f),resolve(dest,f),{recursive:true})
git('add','--','academic-site')
git('commit','-m','Add academic portfolio and CMS in academic-site')
console.log('Review the commit in',dir,'then run git push -u origin research-portfolio from that directory.')
