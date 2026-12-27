import Site from '../site'
import {read} from '../store'
import {notFound} from 'next/navigation'
export const dynamic='force-dynamic'
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const c=(await read()).content, {slug}=await params
 const index=c.pages.findIndex((p:any)=>p.slug===slug&&!p.hidden)
 if(index<0)notFound()
 return <><title>{c.pages[index].label+' | '+c.name}</title><Site c={c} index={index}/></>
}
