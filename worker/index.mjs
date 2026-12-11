import contract from '../src/tracking-contract.json' with { type: 'json' }

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const allowedKeys=new Set(['event_name','event_id','cta_id','fbp','fbc'])
const isConfigured=env=>env.META_CAPI_ENABLED!=='false'&&Boolean(env.META_CAPI_TOKEN)

async function readBody(request){
 if(!request.body)throw new Error('body')
 const reader=request.body.getReader(),chunks=[]
 let length=0
 try{while(true){const{value,done}=await reader.read();if(done)break;length+=value.length;if(length>4096){await reader.cancel();throw new Error('size')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(length);let offset=0
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 return JSON.parse(new TextDecoder().decode(bytes))
}

export async function handleTracking(request,env,fetcher=fetch){
 const url=new URL(request.url)
 if(url.pathname==='/api/tracking/config'){
  if(request.method!=='GET')return json({error:'method_not_allowed'},405)
  return json({pixelId:contract.metaPixelId,capiEnabled:isConfigured(env)})
 }
 if(url.pathname!=='/api/tracking/events')return json({error:'not_found'},404)
 if(request.method!=='POST')return json({error:'method_not_allowed'},405)
 const origin=request.headers.get('Origin')
 if(!contract.productionOrigins.includes(origin)||!contract.productionOrigins.includes(url.origin))return json({error:'origin_not_allowed'},403)
 if(!isConfigured(env))return json({error:'not_configured'},503)
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'invalid_content_type'},415)
 const ip=request.headers.get('CF-Connecting-IP')??''
 if(!/^[0-9a-fA-F:.]{3,64}$/.test(ip))return json({error:'missing_client_ip'},400)
 if(env.TRACKING_RATE_LIMIT){const result=await env.TRACKING_RATE_LIMIT.limit({key:ip});if(!result.success)return json({error:'rate_limited'},429)}
 let input
 try{input=await readBody(request)}catch(error){return json({error:'invalid_body'},error.message==='size'?413:400)}
 if(!input||Array.isArray(input)||typeof input!=='object'||Object.keys(input).some(key=>!allowedKeys.has(key)))return json({error:'invalid_payload'},400)
 if(!['PageView','Contact'].includes(input.event_name)||typeof input.event_id!=='string'||!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(input.event_id))return json({error:'invalid_event'},400)
 const cta=typeof input.cta_id==='string'&&Object.hasOwn(contract.ctas,input.cta_id)?contract.ctas[input.cta_id]:undefined
 if(input.event_name==='Contact'&&!cta)return json({error:'invalid_cta'},400)
 if(input.event_name==='PageView'&&input.cta_id!==undefined)return json({error:'invalid_cta'},400)
 const user_data={client_ip_address:ip,client_user_agent:(request.headers.get('User-Agent')??'').slice(0,512)}
 for(const key of ['fbp','fbc']){
  if(input[key]===undefined)continue
  if(typeof input[key]!=='string'||!/^fb\.\d\.\d{10,13}\.[\w-]{1,500}$/.test(input[key]))return json({error:'invalid_identifier'},400)
  user_data[key]=input[key]
 }
 let sourcePath='/',testCode=''
 try{const source=new URL(request.headers.get('Referer')??url.origin);if(source.origin===url.origin&&/^\/case-itaipu\/?$/.test(source.pathname)){sourcePath='/case-itaipu/';const code=source.searchParams.get('meta_test_event_code')??'';if(/^TEST\d{3,12}$/.test(code))testCode=code}}catch{}
 const event={event_name:input.event_name,event_id:input.event_id,event_time:Math.floor(Date.now()/1000),action_source:'website',event_source_url:url.origin+sourcePath,user_data}
 if(cta)event.custom_data={...cta,cta_id:input.cta_id,contact_channel:'whatsapp',contact_stage:'click_intent'}
 const payload={data:[event]}
 if(testCode||env.META_TEST_EVENT_CODE)payload.test_event_code=testCode||env.META_TEST_EVENT_CODE
 try{
  const response=await fetcher(`https://graph.facebook.com/v25.0/${contract.metaPixelId}/events`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${env.META_CAPI_TOKEN}`},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)})
  const result=await response.json()
  if(!response.ok||result.events_received!==1)return json({error:'upstream_rejected'},502)
  return json({received:true,event_id:input.event_id})
 }catch{return json({error:'upstream_unavailable'},502)}
}

export default{
 async fetch(request,env){
  if(new URL(request.url).pathname.startsWith('/api/tracking/'))return handleTracking(request,env)
  return env.ASSETS.fetch(request)
 },
}
