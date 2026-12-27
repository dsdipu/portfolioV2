import Site from './site'
import {read} from './store'
export const dynamic='force-dynamic'
export async function generateMetadata(){const {content:c}=await read();return {title:c.title,description:c.description}}
export default async function Home(){return <Site c={(await read()).content}/>}
