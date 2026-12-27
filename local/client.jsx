import React from 'react'
import {createRoot} from 'react-dom/client'
import Editor from '../academic-site/app/editor'
const root=createRoot(document.getElementById('studio'))
async function start(){
 const response=await fetch('/api/session',{cache:'no-store'})
 if(!response.ok){location.replace('/admin');return}
 root.render(<Editor initial={await response.json()} githubReady={false} localMode/>)
}
start().catch(()=>root.render(<p>Unable to open the studio. Restart the local server and refresh.</p>))
