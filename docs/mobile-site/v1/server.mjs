// Portable HTTP handler. Deployment adapter MUST enforce owner identity using
// trusted platform context; never trust browser-provided identity or bypass tokens.
import {validateSnapshot,MAX_BYTES} from './core.mjs';
const json=(status,body)=>new Response(JSON.stringify(body),{status,headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
async function readBounded(request) {
  if (!request.body) throw new Error('empty');
  const reader=request.body.getReader(); let bytes=0; const chunks=[];
  try {
    for (;;) { const {value,done}=await reader.read(); if(done)break;
      bytes+=value.byteLength;
      if(bytes>MAX_BYTES){await reader.cancel();throw new RangeError('too large');}
      chunks.push(value);
    }
  } finally {reader.releaseLock();}
  const all=new Uint8Array(bytes);let offset=0;
  for(const c of chunks){all.set(c,offset);offset+=c.byteLength;}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all));
}
export function createSnapshotHandler({authorize,store,origin}) {
  if(typeof authorize!=='function'||!store?.read||!store?.replaceIfNewer||new URL(origin).origin!==origin)
    throw new Error('Missing trusted deployment adapter');
  return async request=>{
    const u=new URL(request.url);
    if(u.origin!==origin||u.pathname!=='/api/organizer/snapshot')return json(404,{ok:false});
    try {
      if(await authorize(request)!==true)return json(403,{ok:false});
      if(request.method==='GET'){
        const snapshot=await store.read();
        if(snapshot!==null&&!validateSnapshot(snapshot))return json(500,{ok:false});
        return json(200,{ok:true,snapshot});
      }
      if(request.method!=='POST')return json(405,{ok:false});
      if(request.headers.get('Origin')!==origin ||
        !/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))
        return json(403,{ok:false});
      let snapshot;
      try{snapshot=await readBounded(request);}catch(e){return json(e instanceof RangeError?413:400,{ok:false});}
      if(!validateSnapshot(snapshot))return json(400,{ok:false});
      // Storage must compare and write atomically, not read then unconditional put.
      const accepted=await store.replaceIfNewer(snapshot);
      return accepted===true?json(200,{ok:true}):json(409,{ok:false});
    }catch{return json(500,{ok:false});}
  };
}
