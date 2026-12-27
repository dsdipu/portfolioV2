import {allowed,read} from '../store'
import Editor from '../editor'
export const dynamic='force-dynamic'
export default async function Admin(){
 if(!await allowed(true))return <p>Access restricted to the portfolio owner.</p>
 return <Editor initial={await read(false)}/>
}
