'use client'
import {useRef,useState,useEffect} from 'react'
export function useCalls(api:any,toast:any){
 const [call,set]=useState<any>(null),ref=useRef<any>(null),remote=useRef<HTMLVideoElement>(null),local=useRef<HTMLVideoElement>(null)
 function change(x:any){ref.current=x;set(x?{...x}:null)}
 function end(send=true){
  const c=ref.current
  if(!c)return
  change(null);clearInterval(c.timer);clearTimeout(c.timeout);c.pc?.close();c.stream?.getTracks().forEach((t:any)=>t.stop())
  if(send&&c.id)api({a:'end',id:c.id}).catch(()=>{})
 }
 useEffect(()=>()=>end(),[])
 function show(c:any){
  if(remote.current&&c.remote)remote.current.srcObject=c.remote
  if(local.current&&c.stream)local.current.srcObject=c.stream
 }
 useEffect(()=>{if(call)show(call)},[call])
 async function start(to:string,video:boolean,incoming?:any){
  if(!incoming&&ref.current)return
  const c:any={to,video,status:'Подключение…',id:incoming?.id}
  change(c)
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{facingMode:'user'}:false})
   if(ref.current!==c){stream.getTracks().forEach(t=>t.stop());return}
   c.stream=stream;show(c)
   const pc=c.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
   pc.ontrack=(e:any)=>{c.remote=e.streams[0];show(c)}
   pc.onconnectionstatechange=()=>{
    if(ref.current!==c)return
    if(pc.connectionState==='connected'){c.status='На связи';change(c);clearTimeout(c.timeout)}
    if(pc.connectionState==='failed'){end();toast('Сеть не пропускает прямой звонок')}
   }
   stream.getTracks().forEach(t=>pc.addTrack(t,stream))
   if(incoming)await pc.setRemoteDescription({type:'offer',sdp:incoming.offer})
   await pc.setLocalDescription(incoming?await pc.createAnswer():await pc.createOffer())
   if(pc.iceGatheringState!=='complete')await new Promise(done=>{pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done(true)};setTimeout(done,3800)})
   if(ref.current!==c)return
   const res=await api({a:incoming?'answer':'offer',to,video,id:c.id,sdp:pc.localDescription!.sdp})
   c.id=c.id||res.id
   if(ref.current!==c){api({a:'end',id:c.id});return}
   c.ready=Date.now();c.status=incoming?'Соединение…':'Вызов…';change(c)
   c.timer=setInterval(()=>api({a:'ping',id:c.id}).catch(()=>{}),18000)
   c.timeout=setTimeout(()=>{if(pc.connectionState!=='connected'){end();toast('Нет ответа')}},48000)
  }catch{end();toast('Не удалось начать звонок. Проверьте доступ к микрофону и камере.')}
 }
 function sync(d:any){
  const c=ref.current
  if(!c){
   const i=d.calls.find((x:any)=>x.recipient===d.id&&!x.answer)
   if(i)change({to:i.sender,id:i.id,incoming:i,status:i.video?'Входящий видеозвонок':'Входящий звонок',video:!!i.video})
  }else if(c.id){
   const i=d.calls.find((x:any)=>x.id===c.id)
   if(!i&&(c.incoming||Date.now()-c.ready>4000))end(false)
   if(i?.answer&&i.sender===d.id&&c.pc&&!c.answered){c.answered=true;c.pc.setRemoteDescription({type:'answer',sdp:i.answer}).catch(()=>end())}
  }
 }
 function mute(){const c=ref.current,t=c.stream?.getAudioTracks()[0];if(t){t.enabled=!t.enabled;c.muted=!t.enabled;change(c)}}
 return {call,local,remote,start,end,sync,mute}
}
