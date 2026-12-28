import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../chatgpt-auth'
import {handle} from './service'
export const dynamic='force-dynamic'
async function run(req:Request){
 const u=await getChatGPTUser()
 if(!u)return Response.json({error:'Войдите через ChatGPT',login:true},{status:401})
 try{return await handle(req,u.userId,env.DB!,env.BUCKET!)}
 catch(e){return Response.json({error:String(e).includes('UNIQUE')?'Этот ник уже занят':'Не удалось выполнить запрос. Попробуйте ещё раз.'},{status:400})}
}
export {run as GET,run as POST}
