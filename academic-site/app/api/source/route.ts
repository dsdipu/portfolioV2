import {allowed} from '../../store'
import source from '../../../snapshot.json'
export const dynamic='force-dynamic'
export async function GET(){
 if(!await allowed())return new Response(null,{status:403})
 return Response.json(source,{headers:{'Cache-Control':'private,no-store'}})
}
