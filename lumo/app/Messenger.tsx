// @ts-nocheck
'use client'
import React,{useState as useValue,useEffect,useRef} from 'react'
import {Search,SquarePen,MessageCircle,Users,Settings,Plus,Bookmark,Gift,Phone,Video,ArrowLeft,MoreHorizontal,Mic,Smile,Send,Paperclip,ChevronRight,Check,CheckCheck,Star,BadgeCheck,Camera,Shield,Trash2,Megaphone,X,UserRound,Copy,Image as Photo,StopCircle,PhoneOff,MicOff,Sparkles,Globe,Lock,Pin,Bell,Sun,Moon,Palette,LogOut,CheckCircle2,UserPlus,Heart} from 'lucide-react'
import {useCalls} from './useCalls'
const items=['Люми','Сатурн','Корона','Сердце'],cost=[100,150,500,250],emoji=['💜','🔥','😂','😍','👍','🥹','✨','🚀','😎','👑','🪐','💎']
const file=k=>'/api?file='+encodeURIComponent(k),clock=t=>new Date(t).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})
const status=u=>u?.block?'Вы заблокировали':!u?.seen?'Был(а) давно':Date.now()-u.seen<38000?'В сети':Date.now()-u.seen<86400000?'Был(а) недавно':'Был(а) давно'
const api=async (b,f)=>{
 let body=JSON.stringify(b),headers={'x-lumo':'1'}
 if(f){const d=new FormData();d.append('json',body);d.append('file',f);body=d}else headers['Content-Type']='application/json'
 const r=await fetch('/api',{method:'POST',headers,body})
 const x=await r.json()
 if(x.error&&!x.login)throw Error(x.error)
 return x
}
function Spin({i}){
 const [k,set]=useValue(15)
 useEffect(()=>{let t=setInterval(()=>set(x=>(x+1)%16),155);return ()=>clearInterval(t)},[])
 return <div className="spin" style={{backgroundImage:'url(/spin'+i+'.webp)',backgroundPosition:(k%4*100/3)+'% '+Math.floor(k/4)*100/3+'%'}}/>
}
function Btn({icon:I,label,onClick,cls=''}){return <button type="button" className={'icon '+cls} title={label} aria-label={label} onClick={onClick}><I size={21}/></button>}
function Tag({u}){return <b className="tag">{u?.name} {!!u?.badge&&<BadgeCheck size={17} fill="var(--accent)" color="white"/>}{!!u?.plus&&(u.emoji||' ✦')}</b>}
function Av({u,size=46,children}){
 return <span className="av" style={{width:size,height:size,background:u?.avatar?'transparent':u?.color||'linear-gradient(140deg,#ac95ff,#6245de)',fontSize:size*.4}}>{children||(u?.avatar?<img src={file(u.avatar)}/>:u?.id==='orion'?<img src="/1.webp"/>:u?.name?.[0]?.toUpperCase())}{status(u)==='В сети'&&<i/>}</span>
}
function Row({icon:I,children,onClick,extra}){return <button className="row" onClick={onClick}><I size={20}/><span>{children}</span>{extra||<ChevronRight size={17}/>}</button>}
export default function Messenger({login,logout}){
 const [d,set]=useValue(null),[room,R]=useValue('lumi'),[opened,O]=useValue(false),[panel,P]=useValue(''),[target,T]=useValue(''),[query,Q]=useValue(''),[filter,F]=useValue(0),[msg,M]=useValue(''),[notice,N]=useValue(''),[busy,B]=useValue(false),[kind,K]=useValue('dm'),[selected,S]=useValue([]),[pick,G]=useValue(0),[reaction,A]=useValue(null),[rec,Rec]=useValue(false),[faces,E]=useValue(false),[theme,H]=useValue('light'),[wall,W]=useValue(0),[notify,U]=useValue(false),[bot,L]=useValue([]),[story,V]=useValue(null),[profileEmoji,Y]=useValue(''),[offline,Z]=useValue(false),[custom,C]=useValue(''),[find,J]=useValue('')
 const timer=useRef(),list=useRef(),picker=useRef(),recorder=useRef(),data=useRef(),sequence=useRef(0),seen=useRef(null),lock=useRef(false),active=useRef(),scroll=useRef(false)
 const toast=s=>{N(s);clearTimeout(timer.current);timer.current=setTimeout(()=>N(''),3300)}
 const calls=useCalls(api,toast),c=calls.call
 active.current={room,opened}
 useEffect(()=>{H(localStorage.theme||'light');W(+(localStorage.wall||0));U(localStorage.notify==='1');C(localStorage.custom||'')},[])
 function alertUser(s){toast(s);if(localStorage.notify==='1'&&window.Notification?.permission==='granted')try{new Notification('Люмо',{body:s})}catch{}}
 async function sync(){
  const n=++sequence.current,{room,opened}=active.current,prev=data.current
  const visible=!document.hidden&&(opened||innerWidth>740)
  try{
   const x=await api({a:'sync',room,active:!document.hidden,read:visible&&room===prev?.room?prev.msgs?.at(-1)?.id:undefined})
   if(n!==sequence.current)return
   Z(false)
   if(x.id){
    const latest=Math.max(0,...x.last.map(m=>m.id))
    if(seen.current!==null){
     const m=x.last.find(m=>m.id>seen.current&&m.uid!==x.id&&(!visible||m.room!==room))
     if(m)alertUser('Новое сообщение • '+x.users.find(u=>u.id===m.uid)?.name)
     if(x.gifts.some(g=>g.uid===x.id&&g.sender!==x.id&&!prev?.gifts?.some(p=>p.id===g.id)))alertUser('У вас новый подарок!')
     if(x.calls.some(i=>i.recipient===x.id&&!prev?.calls?.some(p=>p.id===i.id)))alertUser('Входящий звонок')
    }
    seen.current=latest;calls.sync(x)
   }
   data.current=x;set(x)
  }catch{Z(true)}
 }
 useEffect(()=>{sync();let t=setInterval(()=>{if(!document.hidden||localStorage.notify==='1'||data.current?.calls?.length)sync()},2800);document.addEventListener('visibilitychange',sync);return ()=>{clearInterval(t);document.removeEventListener('visibilitychange',sync)}},[room,opened])
 useEffect(()=>{const el=list.current;if(el)el.scrollTop=el.scrollHeight},[d?.room,d?.msgs?.at(-1)?.id,bot.length,opened])
 async function act(b,f,after=()=>P('')){
  if(lock.current)return
  lock.current=true;B(true)
  try{let x=await api(b,f);after(x);await sync()}catch(e){toast(e.message)}finally{B(false);lock.current=false}
 }
 const fields=e=>{e.preventDefault();return Object.fromEntries(new FormData(e.currentTarget))}
 if(!d?.id)return <main className="center"><section className="card"><img width="135" src="/0.webp"/><h2>Люмо</h2>{d?.login?<a className="primary" target="_top" href={login}>Войти через ChatGPT</a>:d?.register?<form onSubmit={e=>act({a:'register',...fields(e)})}><h3>Создайте профиль</h3><input required name="name" placeholder="Ваше имя"/><input required name="nick" placeholder="@ник латиницей"/><button className="primary">Зарегистрироваться</button></form>:offline?<button onClick={sync}>Повторить подключение</button>:'Подключаемся…'}<p>{notice}</p></section></main>
 const user=id=>d.users.find(u=>u.id===id),me=user(d.id),u=user(target)||me,others=d.users.filter(x=>x.id!==d.id),members=id=>d.members.filter(x=>x.room===id)
 const info=r=>{
  const peer=r.kind==='dm'?user(members(r.id).find(m=>m.uid!==me.id)?.uid):null
  const last=d.last.find(x=>x.room===r.id)
  return {...r,peer,name:peer?.name||r.title,last,sub:last?(last.kind==='voice'?'Голосовое сообщение':last.body||'Фотография'):peer?status(peer):r.kind==='saved'?'Заметки и важные сообщения':r.kind==='group'?'Группа':'Канал'}
 }
 const lumi={id:'lumi',name:'Люми',sub:'Добро пожаловать в Люмо!',kind:'bot'},gifts={id:'gifts',name:'Подарки',sub:'Коллекция 3D-подарков',kind:'gifts'}
 const rooms=[lumi,...d.rooms.map(info).sort((x,y)=>(y.last?.id||0)-(x.last?.id||0)),gifts]
 const r=rooms.find(x=>x.id===room)||lumi,p=r.peer,isBot=r.id==='lumi',isGroup=['group','channel'].includes(r.kind),writable=!(p?.block||p?.hidden||r.kind==='channel'&&r.owner!==me.id)
 const check=s=>(s||'').toLowerCase().includes(query.trim().toLowerCase().replace(/^@/,''))
 const people=others.filter(x=>check(x.name)||check(x.nick))
 const open=id=>{if(rec)return toast('Завершите запись');P('');Q('');M('');A(null);E(false);R(id);O(true);J('')}
 const profile=id=>{T(id);P('profile')}
 const dm=id=>act({a:'create',kind:'dm',to:id},null,x=>open(x.room))
 const create=(k='dm')=>{K(k);S([]);Q('');P('create')}
 const shop=id=>{T(id);P('shop')}
 const copy=async()=>{try{await navigator.clipboard.writeText(location.origin);toast('Ссылка скопирована')}catch{toast(location.origin)}}
 const send=(f,voice=false)=>{
  if(isBot){if(msg.trim()){L([...bot,msg]);M('')}return}
  if(!msg.trim()&&!f)return
  act({a:'send',room,body:voice?'':msg,kind:voice?'voice':'text'},f,()=>{M('');E(false)})
 }
 async function record(){
  if(rec){recorder.current.stop();return}
  let stream
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(active.current.room!==room){stream.getTracks().forEach(t=>t.stop());return}
   const a=new MediaRecorder(stream),chunks=[];recorder.current=a
   a.ondataavailable=e=>chunks.push(e.data)
   a.onstop=()=>{stream.getTracks().forEach(t=>t.stop());Rec(false);if(!a.cancelled)send(new File(chunks,'voice',{type:a.mimeType.split(';')[0]}),true)}
   a.start();Rec(true);setTimeout(()=>{if(a.state==='recording')a.stop()},90000)
  }catch{stream?.getTracks().forEach(t=>t.stop());toast('Нужен доступ к микрофону')}
 }
 const av=(x,size=50)=>x.peer?<Av u={x.peer} size={size}/>:<Av size={size} u={{color:({bot:'#e9e3ff',saved:'linear-gradient(135deg,#65d6ff,#3383f9)',gifts:'#ffebf1',group:'#45bca9',channel:'#ea8a49'})[x.kind]}}>{x.kind==='bot'?<img src="/0.webp"/>:x.kind==='saved'?<Bookmark size={size/2}/>:x.kind==='gifts'?<img src="/3.webp"/>:x.kind==='group'?<Users/>:<Megaphone/>}</Av>
 const chips=['Все','Группы','Каналы'],roomList=rooms.filter(x=>check(x.name)&&(!filter||x.kind===['','group','channel'][filter]))
 const nav=(Icon,label,fn,on=false)=><button className={on?'on':''} onClick={fn}><Icon size={22}/>{label}</button>
 const person=(x,fn,extra=null)=><button className="contact" key={x.id} onClick={fn}><Av u={x}/><div><Tag u={x}/><small>@{x.nick} · {status(x)}</small></div>{extra}</button>
 const invite=<><Row icon={Copy} onClick={copy}>Скопировать ссылку</Row><p className="muted">Сначала откройте другу доступ в настройках сайта. После входа он сможет найти вас по нику @{me.nick}.</p></>
 const giftGrid=(arr,own=false)=><div className="grid">{arr.map((g,j)=><button key={j} onClick={()=>{G(g.item);P(own?'view':'buy')}}><img src={'/'+g.item+'.webp'}/><b>{items[g.item]}</b><small>{own?'От '+user(g.sender)?.name:'⭐ '+cost[g.item]}</small></button>)}</div>
 const gallery=id=>giftGrid(d.gifts.filter(g=>g.uid===id),true)
 const settings=()=>{T(me.id);P('settings')}
 const title=({settings:'Настройки',profile:'Профиль',edit:'Мой профиль',admin:'Панель владельца',shop:'Магазин подарков',buy:items[pick],view:items[pick],create:'Создать',story:'Новая история',watch:'История',members:r.name,contacts:'Контакты',invite:'Пригласить друга',search:'Поиск в чате',plus:'Люмо Plus'})[panel]
 const findBox=<label className="search"><Search size={19}/><input placeholder="Поиск по имени или @нику" value={query} onChange={e=>Q(e.target.value)}/></label>
 return <main className={theme+' '+(opened?'opened':'')}>
 <aside>
 <header><img width="37" src="/favicon.svg"/><h1>Люмо</h1><Btn icon={SquarePen} label="Новый чат" cls="soft" onClick={()=>create()}/></header>
 {findBox}
 <div className="stories">
 <button onClick={()=>P('story')}><span className="add"><Av u={{...me,seen:0}} size={56}/><Plus size={20}/></span>Моя история</button>
 {d.stories.map(x=><button key={x.id} onClick={()=>{V(x);P('watch')}}><span className="ring"><Av u={user(x.uid)} size={50}>{x.file&&<img src={file(x.file)}/>}</Av></span>{user(x.uid)?.name}</button>)}
 {[['Люми',0,'Откройте новый чат и найдите друга по @нику.'],['Подарки',2,'Собирайте 3D-подарки и дарите их друзьям.'],['Plus',1,'Добавьте любимый эмодзи рядом с именем.']].map(([name,i,body])=><button key={i} onClick={()=>{V({name,i,body});P('watch')}}><span className="ring"><img src={'/'+i+'.webp'}/></span>{name}</button>)}
 </div>
 <div className="tabs">{chips.map((s,i)=><button key={i} className={filter===i?'on':''} onClick={()=>F(i)}>{s}</button>)}</div>
 <div className="rows">
 {query&&people.map(x=>person(x,()=>profile(x.id)))}
 {roomList.map(x=><button key={x.id} className={'contact '+(room===x.id?'current':'')} onClick={()=>x.id==='gifts'?shop(me.id):open(x.id)}>{av(x)}<div><div className="line">{x.peer?<Tag u={x.peer}/>:<b>{x.name}{x.id==='lumi'&&<BadgeCheck size={17} color="white" fill="var(--accent)"/>}</b>}<small>{x.last?clock(x.last.time):x.id==='lumi'?<Pin size={15}/>:null}</small></div><small>{x.sub}</small></div>{!!x.unread&&<em>{x.unread}</em>}</button>)}
 {!roomList.length&&!query&&<button className="link" onClick={()=>create(filter===1?'group':'channel')}>+ {filter===1?'Создать группу':'Создать канал'}</button>}
 {query&&!people.length&&!roomList.length&&<p>Ничего не найдено</p>}
 </div>
 <button className="invite" onClick={()=>P('invite')}><UserPlus size={19}/>Пригласить друга<ChevronRight size={17}/></button>
 <nav>{nav(MessageCircle,'Чаты',()=>{Q('');F(0);P('')},!panel)}{nav(Users,'Контакты',()=>{Q('');P('contacts')},panel==='contacts')}{nav(Gift,'Подарки',()=>shop(me.id),panel==='shop')}{nav(Settings,'Настройки',settings,panel==='settings')}</nav>
 </aside>
 <article>
 <header><Btn icon={ArrowLeft} label="Назад" cls="back" onClick={()=>{if(!rec)O(false);else toast('Завершите запись')}}/>
 <button className="who" onClick={()=>isGroup?P('members'):isBot?P('invite'):profile(p?.id||me.id)}>{av(r,43)}<div><b>{r.name}{isBot&&<BadgeCheck size={17} fill="var(--accent)" color="white"/>}{p?.badge?<BadgeCheck size={16} fill="var(--accent)" color="white"/>:null}{p?.plus?p.emoji||' ✦':''}</b><small>{isBot?'Помощник Люмо':p?status(p):isGroup?members(room).length+' уч.':'Личный чат'}</small></div></button>
 {p&&writable&&<><Btn icon={Phone} label="Позвонить" onClick={()=>calls.start(p.id,false)}/><Btn icon={Video} label="Видеозвонок" onClick={()=>calls.start(p.id,true)}/></>}
 {!isBot&&<Btn icon={Search} label="Поиск" onClick={()=>P('search')}/>}
 <Btn icon={MoreHorizontal} label="Меню чата" onClick={()=>isGroup?P('members'):p?profile(p.id):settings()}/>
 </header>
 <div className={'sky w'+wall} style={wall===3?{backgroundImage:'url('+custom+')'}:{}}>
 <div ref={list} className="list" onClick={()=>{A(null);E(false)}}>
 {isBot?<><div className="welcome"><div className="hero"><img src="/0.webp"/></div><h2>Привет, {me.name}!</h2><p>Я Люми, твой помощник. Найди друзей по нику или пригласи их в Люмо.</p><button className="primary" onClick={()=>create()}><SquarePen size={18}/>Начать чат</button><button className="link" onClick={()=>P('invite')}><UserPlus size={18}/>Пригласить друга</button></div>
 {bot.map((s,i)=><React.Fragment key={i}><div className="bubble mine">{s}</div><div className="bubble">{/подар|зв[её]зд/i.test(s)?'Зайди в «Подарки» и выбери получателя. Звёзды начисляет владелец.':/звон/i.test(s)?'Открой чат с другом и нажми на трубку или камеру. Оба должны быть в Люмо.':'Я справочный бот. Спроси про звонки или подарки. Чтобы написать другу, нажми «Начать чат».'}</div></React.Fragment>)}</>:d.room===room&&<>
 {!d.msgs.length&&<span className="date">{r.kind==='saved'?'Отправьте сюда фото, голосовую заметку или текст':'В этом чате пока нет сообщений'}</span>}
 {d.msgs.filter(m=>m.body.toLowerCase().includes(find.toLowerCase())).map((m,j,arr)=>{
 const mine=m.uid===me.id,rs=d.reactions.filter(x=>x.mid===m.id),read=d.members.some(x=>x.room===room&&x.uid!==me.id&&x.seen>=m.id)
 const react=s=>act({a:'react',room,mid:m.id,emoji:rs.some(y=>y.uid===me.id&&y.emoji===s)?'':s},null,()=>A(null))
 return <React.Fragment key={m.id}>{(!j||new Date(m.time).toDateString()!==new Date(arr[j-1].time).toDateString())&&<span className="date">{new Date(m.time).toLocaleDateString('ru',{day:'numeric',month:'long'})}</span>}
 <div className={'bubble '+(mine?'mine':'')} onClick={e=>{e.stopPropagation();A(reaction===m.id?null:m.id)}}>
 {!mine&&isGroup&&<b>{user(m.uid)?.name}</b>}
 {m.file&&(m.kind==='voice'?<audio controls preload="metadata" src={file(m.file)} onClick={e=>e.stopPropagation()}/>:<img className="photo" src={file(m.file)}/>)}
 {m.body}<time>{clock(m.time)}{mine&&(read?<CheckCheck size={16}/>:<Check size={15}/>)}</time>
 {!!rs.length&&<div>{[...new Set(rs.map(x=>x.emoji))].map(s=><button key={s} onClick={e=>{e.stopPropagation();react(s)}}>{s} {rs.filter(x=>x.emoji===s).length}</button>)}</div>}
 {reaction===m.id&&<div className="react">{emoji.slice(0,6).map(s=><button key={s} onClick={()=>react(s)}>{s}</button>)}</div>}</div></React.Fragment>})}
 </>}
 </div>
 {find&&<button className="link" onClick={()=>J('')}>Сбросить поиск ×</button>}
 {faces&&<div className="faces">{emoji.map(s=><button key={s} onClick={()=>M(msg+s)}>{s}</button>)}</div>}
 <div className="composer">{writable?rec?<><Btn icon={Trash2} label="Отменить" onClick={()=>{recorder.current.cancelled=true;recorder.current.stop()}}/><b style={{flex:1}}>🔴 Идёт запись…</b><Btn icon={StopCircle} cls="send" label="Отправить" onClick={record}/></>:<>
 {!isBot&&<Btn icon={Paperclip} label="Фото" onClick={()=>picker.current.click()}/>}<input type="file" hidden ref={picker} accept="image/jpeg,image/webp,image/png" onChange={e=>{if(e.target.files[0])send(e.target.files[0]);e.target.value=''}}/>
 <input placeholder={busy?'Отправка…':isBot?'Спросить Люми…':'Сообщение…'} value={msg} maxLength={4000} onChange={e=>M(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')send()}}/>
 <Btn icon={Smile} label="Эмодзи" onClick={()=>E(!faces)}/>{p&&<Btn icon={Gift} label="Подарить" onClick={()=>shop(p.id)}/>}
 {isBot||msg.trim()?<Btn icon={Send} cls="send" label="Отправить" onClick={()=>send()}/>:<Btn icon={Mic} cls="send" label="Записать" onClick={record}/>}</>:<small>{isGroup?'Публикует только владелец канала':'Сообщения недоступны'}</small>}</div>
 </div>
 </article>
 {panel&&<div className="veil" onClick={()=>{P('');Q('')}}><section className="modal" onClick={e=>e.stopPropagation()}>
 <header><h3>{title}</h3><Btn icon={X} label="Закрыть" onClick={()=>{P('');Q('')}}/></header>
 {panel==='invite'&&invite}
 {panel==='search'&&<form onSubmit={e=>{J(fields(e).term);P('')}}><input name="term" defaultValue={find} placeholder="Текст сообщения"/><button className="primary">Найти</button></form>}
 {panel==='contacts'&&<>{findBox}{people.map(x=>person(x,()=>profile(x.id)))}{!people.length&&invite}</>}
 {panel==='create'&&<>
 <div className="tabs">{['Чат','Группа','Канал'].map((label,i)=><button key={i} className={kind===['dm','group','channel'][i]?'on':''} onClick={()=>create(['dm','group','channel'][i])}>{label}</button>)}</div>
 <form onSubmit={e=>{const v=fields(e);if(kind!=='dm')act({a:'create',kind,name:v.name,ids:selected},null,x=>open(x.room))}}>
 {kind!=='dm'&&<input name="name" required placeholder="Название" maxLength={32}/>}
 {findBox}
 <div>{people.map(x=><button key={x.id} type="button" className="contact" onClick={()=>kind==='dm'?dm(x.id):S(selected.includes(x.id)?selected.filter(z=>z!==x.id):[...selected,x.id])}><Av u={x}/><div><Tag u={x}/><small>@{x.nick}</small></div>{selected.includes(x.id)&&<CheckCircle2/>}</button>)}</div>
 {kind!=='dm'&&<button className="primary">Создать {kind==='channel'?'канал':'группу'}</button>}
 </form>{!people.length&&invite}</>}
 {panel==='members'&&<><h4>Участники</h4>{members(room).map(m=>person(user(m.uid),()=>profile(m.uid),r.owner===m.uid?'★':null))}{r.owner===me.id&&<><h4>Добавить участников</h4>{others.filter(x=>!members(room).some(m=>m.uid===x.id)).map(x=>person(x,()=>act({a:'invite',room,to:x.id},null,()=>toast('Участник добавлен')),<Plus/>))}{invite}</>}</>}
 {panel==='story'&&<form onSubmit={e=>{let v=fields(e);act({a:'story',body:v.body},v.file?.size?v.file:null)}}><textarea name="body" placeholder="Чем поделитесь?" maxLength={400}/><input type="file" name="file" accept="image/jpeg,image/png,image/webp"/><small>Историю увидят пользователи Люмо в течение 24 часов. Фото до 6 МБ.</small><button className="primary">Опубликовать</button></form>}
 {panel==='watch'&&<div className="watch"><h3>{story.name||user(story.uid)?.name}</h3>{(story.file||story.name)&&<img src={story.name?'/'+story.i+'.webp':file(story.file)}/>}<p>{story.body}</p>{story.uid===me.id?<button className="primary" onClick={()=>act({a:'remove',id:story.id})}>Удалить</button>:story.uid?<button className="primary" onClick={()=>dm(story.uid)}>Написать</button>:<button className="primary" onClick={()=>story.i===2?shop(me.id):story.i===1?P('plus'):create()}>Открыть</button>}</div>}
 {panel==='profile'&&<><div className="centered"><Av u={u} size={86}/><h2><Tag u={u}/></h2><small>@{u.nick} · {status(u)}</small><p>{u.bio}</p></div>
 {u.id===me.id?<Row icon={Settings} onClick={settings}>Настройки</Row>:<>
 {!u.block&&!u.hidden&&<><Row icon={MessageCircle} onClick={()=>dm(u.id)}>Написать</Row><Row icon={Phone} onClick={()=>calls.start(u.id,false)}>Позвонить</Row><Row icon={Video} onClick={()=>calls.start(u.id,true)}>Видеозвонок</Row></>}
 <Row icon={Lock} onClick={()=>act({a:'block',to:u.id,value:!u.block})}>{u.block?'Разблокировать':'Заблокировать'}</Row></>}
 <Row icon={Gift} onClick={()=>shop(u.id)}>Подарить</Row>{gallery(u.id)}</>}
 {panel==='settings'&&<>
 {person(me,()=>{Y(me.emoji||'');P('edit')},<SquarePen size={19}/>)}
 {me.id==='orion'&&<Row icon={Shield} onClick={()=>P('admin')}>Панель владельца</Row>}
 <Row icon={Sparkles} onClick={()=>P('plus')}>Люмо Plus {me.plus?'· активен':''}</Row>
 <Row icon={Gift} onClick={()=>shop(me.id)}>Мои подарки · ⭐ {d.stars}</Row>
 <h4>Тема</h4><div className="tabs">{['Светлая','Ночь','Мята'].map((s,i)=>{const v=['light','night','mint'][i];return <button key={s} className={theme===v?'on':''} onClick={()=>{H(v);localStorage.theme=v}}>{s}</button>})}</div>
 <h4>Обои чатов</h4><div className="walls">{[0,1,2].map(i=><button aria-label={'Обои '+i} key={i} className={'sky w'+i} onClick={()=>{W(i);localStorage.wall=i}}>{wall===i&&<Check/>}</button>)}<label><Photo/><input hidden type="file" accept="image/*" onChange={e=>{let f=e.target.files[0];if(!f)return;if(f.size>2000000)return toast('Выберите файл до 2 МБ');const reader=new FileReader();reader.onload=()=>{localStorage.custom=reader.result;C(reader.result);W(3);localStorage.wall=3};reader.readAsDataURL(f)}}/></label></div>
 <Row icon={Bell} extra={notify?'Вкл':'Выкл'} onClick={async()=>{if(!notify){if(!window.Notification||await Notification.requestPermission()!=='granted')return toast('Доступны только уведомления внутри приложения')}localStorage.notify=notify?'0':'1';U(!notify)}}>Уведомления в браузере</Row>
 <Row icon={UserPlus} onClick={()=>P('invite')}>Пригласить друга</Row>
 <a className="row" href={logout} target="_top"><LogOut size={19}/>Выйти</a></>}
 {panel==='edit'&&<form onSubmit={e=>{let v=fields(e);act({a:'profile',name:v.name,nick:v.nick,bio:v.bio,emoji:profileEmoji},v.file?.size?v.file:null,settings)}}>
 Фото профиля<input name="file" type="file" accept="image/jpeg,image/png,image/webp"/>Имя<input name="name" required defaultValue={me.name} maxLength={32}/>Ник<input name="nick" required defaultValue={me.nick}/>О себе<textarea name="bio" defaultValue={me.bio} maxLength={140}/>
 {!!me.plus&&<>Статус Plus<div className="faces">{emoji.map(s=><button type="button" key={s} className={profileEmoji===s?'on':''} onClick={()=>Y(s)}>{s}</button>)}</div></>}
 <button className="primary">Сохранить</button></form>}
 {panel==='plus'&&<div className="centered"><Spin i={1}/><h2>Люмо Plus</h2><p>Эмодзи рядом с именем и особый значок профиля. Plus выдаёт владелец без оплаты.</p>{me.plus?<button className="primary" onClick={()=>{Y(me.emoji);P('edit')}}>Выбрать эмодзи</button>:me.id==='orion'&&<button className="primary" onClick={()=>P('admin')}>Перейти к выдаче</button>}</div>}
 {panel==='admin'&&me.id==='orion'&&<><div className="centered"><Av u={me} size={76}/><h2><Tag u={me}/></h2><p>Баланс · ⭐ {d.stars}</p></div>
 {['badge','plus'].map((field,i)=><Row key={field} icon={i?Sparkles:BadgeCheck} extra={me[field]?'Убрать':'Выдать'} onClick={()=>act({a:'admin',field,value:!me[field]},null,()=>toast('Профиль обновлён'))}>{i?'Люмо Plus':'Галочка'}</Row>)}
 <form onSubmit={e=>act({a:'admin',field:'stars',amount:+fields(e).amount},null,()=>toast('Звёзды начислены'))}><input name="amount" type="number" min="1" max="100000" defaultValue="1000"/><button className="primary">Начислить себе звёзды</button></form><small>Внутренние баллы без денежной стоимости.</small></>}
 {panel==='shop'&&<><div className="line"><b>Кому</b><b>⭐ {d.stars}</b></div><select value={u.id} onChange={e=>T(e.target.value)}><option value={me.id}>Себе</option>{others.filter(x=>!x.block&&!x.hidden).map(x=><option key={x.id} value={x.id}>@{x.nick}</option>)}</select>{giftGrid(items.map((_,item)=>({item})))}<h4>Моя коллекция</h4>{gallery(me.id)}{!d.gifts.some(g=>g.uid===me.id)&&<small>Пока нет подарков</small>}</>}
 {['view','buy'].includes(panel)&&<div className="centered"><Spin i={pick}/>{panel==='buy'&&<><p>Получатель · @{u.nick}</p><button className="primary" onClick={()=>act({a:'gift',item:pick,to:u.id},null,()=>{toast('Подарок отправлен');P('shop')})}>Подарить за ⭐ {cost[pick]}</button></>}<button className="link" onClick={()=>P('shop')}>К подаркам</button></div>}
 </section></div>}
 {c&&<div className="veil"><section className="modal centered"><h2>{user(c.to)?.name}</h2><p>{c.status}</p><div className="video"><video hidden={!c.video} autoPlay playsInline ref={calls.remote}/><video hidden={!c.video} autoPlay muted playsInline ref={calls.local}/></div><div className="controls">{c.incoming?<Btn icon={Phone} label="Принять" cls="send" onClick={()=>calls.start(c.to,c.video,c.incoming)}/>:<Btn icon={c.muted?MicOff:Mic} label="Микрофон" onClick={calls.mute}/>}<Btn icon={PhoneOff} cls="red" label="Завершить" onClick={()=>calls.end()}/></div></section></div>}
 {(notice||offline)&&<div className="toast">{notice||'Восстанавливаем соединение…'}</div>}
 </main>
}
