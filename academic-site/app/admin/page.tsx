import {env} from 'cloudflare:workers'
import {allowed,read} from '../store'
import Editor from '../editor'
export const dynamic='force-dynamic'
export default async function Admin(){
 if(!await allowed())return <p>Access restricted to the portfolio owner.</p>
 return <Editor githubReady={Boolean(env.PORTFOLIO_GITHUB_TOKEN)} initial={await read(false)}/>
}
