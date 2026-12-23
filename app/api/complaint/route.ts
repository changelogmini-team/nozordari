const words=["bad","broken","late","refund","damaged","wrong","not working","angry","kharap","nosto","vanga","deri","ferot","paini","bhul","খারাপ","নষ্ট","ভাঙা","দেরি","ফেরত","পাইনি","ভুল"];
const fallback=(m:string)=>{const t=m.toLowerCase();
const type=words.some(w=>t.includes(w))?"complaint":/thank|great|good|bhalo|ধন্যবাদ|ভালো/.test(t)?"praise":"question";
const reply={complaint:"Hello, we are sorry about this. Please send your order number and we will check it today.",praise:"Thank you! We are happy to serve you.",question:"Hello, thank you for asking. We will confirm the details shortly."}[type];
return{type,complaint:type==="complaint",reply,source:"keyword rules"}};
export async function POST(req:Request){
 const body=await req.json().catch(()=>({}));const m=String(body.message??"").slice(0,1000);
 const{GEMINI_API_KEY:key,GEMINI_MODEL:model}=process.env;
 if(!key||!model)return Response.json(fallback(m));
 try{
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:"POST",
   headers:{"Content-Type":"application/json","x-goog-api-key":key},signal:AbortSignal.timeout(8000),
   body:JSON.stringify({contents:[{parts:[{text:`Classify this shop customer message as complaint, question or praise and draft a short polite reply in the same language. Do not promise refunds. Return JSON {"type":"complaint"|"question"|"praise","reply":string}. Message: ${JSON.stringify(m)}`}]}],generationConfig:{responseMimeType:"application/json"}})});
  const d=await r.json();const o=JSON.parse(d.candidates[0].content.parts[0].text);
  if(!["complaint","question","praise"].includes(o.type)||typeof o.reply!=="string")throw 0;
  return Response.json({...o,complaint:o.type==="complaint",source:"Gemini"});
 }catch{return Response.json(fallback(m))}
}
