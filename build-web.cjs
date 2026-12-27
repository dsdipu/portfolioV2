const fs=require('fs'),path=require('path'),assert=require('assert')
const src=path.resolve(process.env.SITE_SOURCE||'academic-site'),out=path.resolve('web')
const req=require('module').createRequire(src+'/package.json')
const {buildSync}=req('esbuild')
const cfg={absWorkingDir:src,bundle:true,jsx:'automatic',write:false,minify:true,define:{'process.env.NODE_ENV':'"production"'}}
const content=req('./app/content.json')
const mod={exports:{}}
const built=buildSync({...cfg,platform:'node',packages:'external',format:'cjs',entryPoints:['app/site.tsx']})
new Function('module','require',built.outputFiles[0].text)(mod,req)
const Site=mod.exports.default
const react=req('react'),{renderToString}=req('react-dom/server')
fs.mkdirSync(out,{recursive:true})
fs.cpSync(src+'/public',out,{recursive:true,filter:p=>!p.includes('/backups')})
const script=buildSync({...cfg,platform:'browser',stdin:{resolveDir:src,loader:'jsx',contents:`
import React from 'react'
import {hydrateRoot,createRoot} from 'react-dom/client'
import Site from './app/site'
import snapshot from './app/content.json'
const container=document.querySelector('#portfolio')
const slug=location.pathname.replace(/^\\/|\\/$/g,'').replace(/\\.html$/,'').replace(/^index$/,'')
const element=(c,i)=><Site c={c} index={i}/>
const indexOf=c=>c.pages.findIndex(p=>p.slug===slug&&!p.hidden)
const initial=indexOf(snapshot)
const root=initial>=0?hydrateRoot(container,element(snapshot,initial)):createRoot(container)
`}})
fs.writeFileSync(out+'/portfolio-v4.js',script.outputFiles[0].contents)
fs.copyFileSync(src+'/app/globals.css',out+'/portfolio-v4.css')
const escaped=x=>x.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
for(const [i,p] of [...content.pages,{slug:'unavailable',label:'Page unavailable'}].entries()){
 if(p.hidden)continue
 const body=i<content.pages.length?renderToString(react.createElement(Site,{c:content,index:i})):'<main class="reading"><h1>Page unavailable</h1><a href="/">Home</a></main>'
 const title=i?p.label+' | '+content.name:content.title
 const desc=p.sections?.[0]?.text||content.description
 const doc='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escaped(title)+'</title><meta name="description" content="'+escaped(desc)+'"><link rel="icon" href="/ds.png"><link rel="stylesheet" href="/portfolio-v4.css"><script defer src="/portfolio-v4.js"></script></head><body><div id="portfolio">'+body+'</div></body></html>'
 assert(!doc.includes('/pages/')&&!doc.includes('1518901572'))
 fs.writeFileSync(out+'/'+(p.slug||'index')+'.html',doc)
}
for(const f of fs.readdirSync(out).filter(f=>f.endsWith('.html'))){
 const html=fs.readFileSync(out+'/'+f,'utf8')
 for(const [,u] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
 const route=u.split('#')[0]
 if(route==='/'||route==='/admin')continue
 assert(fs.existsSync(out+route)||fs.existsSync(out+route+'.html'),f+' '+u)
 }
}
console.log('Validated web export',fs.readdirSync(out).length,'entries')