export async function handle(req:Request,auth:string,db:D1Database,bucket:R2Bucket){
 const q=(s:string,...a:any[])=>a.length?db.prepare(s).bind(...a):db.prepare(s)
 const one=(s:string,...a:any[])=>q(s,...a).first<any>()
 const all=async(s:string,...a:any[])=>(await q(s,...a).all<any>()).results
 const out=(x:any={})=>Response.json(x,{headers:{'Cache-Control':'private,no-store'}})
 const fail=(error='Нет доступа')=>out({error})
 const uuid=()=>crypto.randomUUID(),now=Date.now(),day=86400000
 const clean=(v:any,n=100)=>String(v||'').trim().slice(0,n)
 let me=await one('select * from users where auth=?',auth)
 if(req.method==='GET'){
  if(!me)return fail()
  const key=new URL(req.url).searchParams.get('file')||''
  if(!key||!await one('select 1 from users where avatar=? union all select 1 from stories where file=? and time>? and uid not in (select uid from blocks where other=?) union all select 1 from messages where file=? and room in (select room from members where uid=?)',key,key,now-day,me.id,key,me.id))return fail()
  const f=await bucket.get(key)
  return f?new Response(f.body,{headers:{'Content-Type':f.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private,max-age=600','X-Content-Type-Options':'nosniff'}}):fail()
 }
 if(req.headers.get('x-lumo')!=='1')return fail()
 const form=req.headers.get('content-type')?.includes('multipart')?await req.formData():null
 const b=form?JSON.parse(String(form.get('json'))):await req.json() as any
 const a=b.a,room=clean(b.room),to=clean(b.to),nick=clean(b.nick,25).toLowerCase().replace(/^@/,''),name=clean(b.name,32),body=clean(b.body,4000)
 const valid=/^[a-z][a-z0-9_]{2,21}$/.test(nick)&&name
 if(!me){
  if(a==='sync')await q("insert or ignore into users(id,auth,nick,name,bio,seen,stars,plus,badge) select 'orion',?,'orion','Orion','',?,0,0,0 where not exists(select 1 from users)",auth,now).run()
  if(a==='register'){
   if(!valid)return fail('Укажите имя и ник из 3–22 латинских букв, цифр и _')
   await q("insert into users(id,auth,nick,name,bio,seen,stars,plus,badge) values(?,?,?,?,'',?,0,0,0)",uuid(),auth,nick,name,now).run()
  }
  me=await one('select * from users where auth=?',auth)
  if(!me)return out({register:true})
 }
 const id=me.id
 const member=(r:string,u:string)=>q('insert or ignore into members values(?,?,?,0)',r+':'+u,u,r)
 if(!await one('select 1 from rooms where id=?',id))await db.batch([q("insert or ignore into rooms values(?,'saved','Избранное',?)",id,id),member(id,id)])
 const blocked=async(u:string)=>!!await one('select 1 from blocks where key in (?,?)',id+':'+u,u+':'+id)
 const peer=async(u:string)=>u&&u!==id&&await one('select 1 from users where id=?',u)&&!await blocked(u)
 async function upload(audio=false){
  const file=form?.get('file')
  if(!(file instanceof File))return null
  if(file.size>6000000||!(audio?/^audio\/(webm|ogg|mp4)(;|$)/:/^image\/(jpeg|png|webp)$/).test(file.type))throw Error()
  const key=uuid()
  await bucket.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}})
  return key
 }
 if(a==='admin'){
  if(id!=='orion')return fail()
  if(b.field==='stars'&&Number.isInteger(b.amount)&&b.amount>0&&b.amount<=100000)await q('update users set stars=stars+? where id=?',b.amount,id).run()
  else if(['badge','plus'].includes(b.field))await q('update users set '+b.field+'=? where id=?',+!!b.value,id).run()
  else return fail()
  return out()
 }
 if(a==='profile'){
  if(!valid)return fail('Введите имя и ник латиницей, от 3 до 22 символов')
  await q('update users set name=?,nick=?,bio=?,emoji=?,avatar=? where id=?',name,nick,clean(b.bio,140),me.plus?clean(b.emoji,8):'',await upload()||me.avatar,id).run()
  return out()
 }
 if(a==='block'&&id!==to){
  const k=id+':'+to
  await db.batch([b.value?q('insert or ignore into blocks values(?,?,?)',k,id,to):q('delete from blocks where key=?',k),q('delete from calls where (sender=? and recipient=?) or (sender=? and recipient=?)',id,to,to,id)])
  return out()
 }
 if(a==='gift'){
  const price=[100,150,500,250][b.item]
  if(!Number.isInteger(b.item)||!price||!(to===id||await peer(to)))return fail()
  const g=uuid()
  const result=await db.batch([q('insert into gifts select ?,?,?,?,? where exists (select 1 from users where id=? and stars>=?)',g,to,id,b.item,now,id,price),q('update users set stars=stars-? where id=? and exists(select 1 from gifts where id=?)',price,id,g)])
  return result[0].meta.changes?out():fail('Недостаточно звёзд')
 }
 if(a==='story'){
  const file=await upload()
  if(!file&&!body)return fail('Добавьте фото или текст')
  const old=await all('select file from stories where time<? and file is not null limit 50',now-day)
  if(old.length)await bucket.delete(old.map(x=>x.file))
  await db.batch([q('delete from stories where time<? and file is null',now-day),...old.map(x=>q('delete from stories where file=?',x.file)),q('insert into stories values(?,?,?,?,?)',uuid(),id,body.slice(0,400),file,now)])
  return out()
 }
 if(a==='remove'){await q('delete from stories where uid=? and id=?',id,b.id).run();return out()}
 if(a==='create'){
  if(!['dm','group','channel'].includes(b.kind))return fail()
  const dm=b.kind==='dm',ids:string[]=dm?[to]:[...new Set<string>(b.ids||[])].slice(0,40)
  if(!dm&&!name)return fail('Введите название')
  for(const u of ids)if(!await peer(u))return fail('Связь недоступна')
  const r=dm?[id,to].sort().join('_'):uuid()
  await db.batch([q('insert or ignore into rooms values(?,?,?,?)',r,b.kind,dm?'':name,id),...[id,...ids].map(u=>member(r,u))])
  return out({room:r})
 }
 if(a==='offer'&&await peer(to)){
  const key=uuid()
  await db.batch([q('delete from calls where time<? or sender=?',now-120000,id),q('insert into calls values(?,?,?,?,null,?,?)',key,id,to,String(b.sdp).slice(0,60000),+!!b.video,now)])
  return out({id:key})
 }
 if(a==='answer'){await q('update calls set answer=? where recipient=? and id=?',String(b.sdp).slice(0,60000),id,b.id).run();return out()}
 if(a==='end'){await q('delete from calls where (recipient=? or sender=?) and id=?',id,id,b.id).run();return out()}
 if(a==='ping'){await q('update calls set time=? where id=? and (recipient=? or sender=?)',now,b.id,id,id).run();return out()}
 const r=room?await one('select rooms.* from rooms join members on rooms.id=members.room where rooms.id=? and members.uid=?',room,id):null
 if(a==='invite'&&r&&r.owner===id&&['channel','group'].includes(r.kind)&&await peer(to)){await member(room,to).run();return out()}
 if(a==='send'||a==='react'){
  if(!r||r.kind==='dm'&&await blocked(room.split('_').find((x:string)=>x!==id)!))return fail('Связь недоступна')
  if(a==='react'){
   if(!await one('select 1 from messages where id=? and room=?',b.mid,room))return fail()
   const key=id+':'+b.mid
   await (b.emoji?q('insert or replace into reactions values(?,?,?,?)',key,b.mid,id,clean(b.emoji,8)):q('delete from reactions where key=?',key)).run()
  }else{
   if(r.kind==='channel'&&r.owner!==id)return fail()
   const voice=b.kind==='voice',file=await upload(voice)
   if(!file&&!body)return fail('Пустое сообщение')
   await q('insert into messages(room,uid,body,file,kind,time) values(?,?,?,?,?,?)',room,id,body,file,file?voice?'voice':'photo':'text',now).run()
  }
  return out()
 }
 if(a!=='sync'&&a!=='register')return fail()
 if(b.active&&now-me.seen>12000)await q('update users set seen=? where id=?',now,id).run()
 if(r&&b.active&&Number.isInteger(b.read))await q('update members set seen=max(seen,?) where uid=? and room=? and seen<?',b.read,id,room,b.read).run()
 const users=await all('select id,nick,name,bio,avatar,seen,plus,badge,emoji from users')
 const blocks=await all('select * from blocks where uid=? or other=?',id,id)
 for(const u of users){
  u.block=blocks.some(x=>x.other===u.id);u.hidden=blocks.some(x=>x.uid===u.id)
  if(u.hidden||u.block)u.seen=0
 }
 const rooms=await all('select r.*,m.seen,(select count(*) from messages where room=r.id and uid<>? and id>m.seen) unread,(select max(id) from messages where room=r.id) last from rooms r join members m on m.room=r.id where m.uid=?',id,id)
 const members=await all('select * from members where room in (select room from members where uid=?)',id)
 const last=await all('select * from messages where id in (select max(id) from messages where room in (select room from members where uid=?) group by room)',id)
 const msgs=r?await all('select * from messages where room=? order by id desc limit 120',room):[]
 const reactions=r?await all('select * from reactions where mid in (select id from messages where room=? order by id desc limit 120)',room):[]
 const stories=(await all('select * from stories where time>? order by time desc',now-day)).filter(x=>!blocks.some(y=>y.uid===x.uid||y.other===x.uid))
 const calls=await all('select * from calls where (sender=? or recipient=?) and time>?',id,id,now-65000)
 const gifts=await all('select * from gifts order by time desc limit 500')
 return out({id,stars:me.stars,users,rooms,members,last,msgs:msgs.reverse(),reactions,stories,calls,gifts,room})
}
