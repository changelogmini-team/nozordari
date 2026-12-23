"use client";
import{useEffect,useState}from"react";
const day=(n=0)=>new Date(Date.now()+n*864e5).toLocaleDateString("en-CA");
const tk=(n:number)=>"৳"+n.toLocaleString("en-IN");
const demo=()=>({
 invoices:[{id:101,name:"Demo Traders",amount:5000,due:day(-12),paid:false},{id:102,name:"Sample Store",amount:7000,due:day(-4),paid:false},{id:103,name:"Test Cafe",amount:3000,due:day(-2),paid:true}],
 items:[["Notebooks",8,60],["Pens",64,10],["Folders",41,35]].map(([name,stock,price],i)=>({id:i+1,name:String(name),stock:Number(stock),price:Number(price),daily:2,lead:4,safety:4})),
 leads:[{id:1,name:"Lead A",note:"Asked for a price",next:day(),contacted:""},{id:2,name:"Lead B",note:"Visited the shop",next:day(-1),contacted:""},{id:3,name:"Lead C",note:"Called yesterday",next:day(3),contacted:day(-1)}],
 messages:[["What time do you open?","question","Hello, thank you for asking. We will confirm our hours shortly."],["My order arrived broken.","complaint","Hello, we are sorry your order arrived broken. Please send your order number and we will check it today."],["Great service, thanks!","praise","Thank you! We are happy to serve you."]].map(([text,type,reply],i)=>({id:i+1,text,type,reply,complaint:type==="complaint",source:"demo data",done:false}))});
type DB=ReturnType<typeof demo>;
const tabs=["Today","Invoices","Stock","Pricing","Leads","Complaints"];
const wa=(t:string)=><a className="btn" target="_blank" rel="noreferrer" href={"https://wa.me/?text="+encodeURIComponent(t)}>WhatsApp</a>;

function Add({fields,label,onAdd}:{fields:[string,string,string][],label:string,onAdd:(v:any)=>void}){
 return <form onSubmit={e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f);
  onAdd(Object.fromEntries(fields.map(([k,,t])=>[k,t==="number"?Number(d.get(k)):String(d.get(k))])));f.reset()}}>
  {fields.map(([k,l,t])=><label key={k}>{l}<input name={k} type={t} min={0} required/></label>)}<button>{label}</button></form>}

export default function App(){
 const[db,setDb]=useState<DB|null>(null);const[tab,setTab]=useState("Today");
 const[text,setText]=useState("");const[busy,setBusy]=useState(false);const[err,setErr]=useState("");
 const[p,setP]=useState({cost:50,margin:50,fixed:10000,sold:99});
 useEffect(()=>{let d=demo();try{d=JSON.parse(localStorage.getItem("nozordari-v2")!)||d}catch{}setDb(d)},[]);
 useEffect(()=>{if(db)try{localStorage.setItem("nozordari-v2",JSON.stringify(db))}catch{}},[db]);
 if(!db)return <main>Loading…</main>;
 const up=(x:Partial<DB>)=>setDb(o=>({...o!,...x}));
 const edit=<K extends keyof DB>(k:K,id:number,x:object)=>setDb(o=>({...o!,[k]:o![k].map((r:any)=>r.id===id?{...r,...x}:r)}));
 const add=(k:keyof DB,v:object)=>setDb(o=>({...o!,[k]:[...o![k],{id:Date.now(),...v}]}));
 const unpaid=db.invoices.filter(i=>!i.paid),over=unpaid.filter(i=>i.due<day());
 const point=(i:DB["items"][0])=>i.daily*i.lead+i.safety;
 const low=db.items.filter(i=>i.stock<=point(i)),due=db.leads.filter(l=>l.next&&l.next<=day()),open=db.messages.filter(m=>m.complaint&&!m.done);
 const sum=(a:{amount:number}[])=>a.reduce((s,i)=>s+i.amount,0);
 const valid=p.cost>=0&&p.fixed>=0&&p.margin>0&&p.margin<100&&p.cost>0;
 const price=valid?Math.ceil(p.cost/(1-p.margin/100)):0,units=valid?Math.ceil(p.fixed/(price-p.cost)):0;
 async function check(){setBusy(true);setErr("");
  try{const r=await fetch("/api/complaint",{method:"POST",body:JSON.stringify({message:text})});if(!r.ok)throw 0;
   add("messages",{...(await r.json()),text,done:false});setText("")}catch{setErr("Could not check the message. Try again.")}
  setBusy(false)}
 const paid=db.invoices.filter(i=>i.paid),late=(d:string)=>Math.round((Date.parse(day())-Date.parse(d))/864e5);
 const order=(i:DB["items"][0])=>Math.max(0,i.daily*(i.lead+14)+i.safety-i.stock);
 const profit=p.sold*(price-p.cost)-p.fixed,max=Math.max(units*2,p.sold,1),top=Math.max(price*max,p.fixed+p.cost*max,1);
 const X=(u:number)=>40+u/max*500,Y=(v:number)=>220-v/top*200;
 const stats=(a:[string,string|number,string][])=><div className="stats">{a.map(([l,v,c])=><div className="stat" key={l}>{l}<b className={c}>{v}</b></div>)}</div>;
 const actions=[
  ...[...over].sort((a,b)=>b.amount*late(b.due)-a.amount*late(a.due)).map(i=>["Invoices",`Collect ${tk(i.amount)} from ${i.name}, ${late(i.due)} days overdue`]),
  ...open.map(m=>["Complaints",`Reply to complaint: ${m.text}`]),
  ...low.map(i=>["Stock",`Order ${order(i)} ${i.name}, about ${i.daily?Math.floor(i.stock/i.daily):"many"} days of stock left`]),
  ...due.map(l=>["Leads",`Follow up with ${l.name}: ${l.note}`])];
 return <><header><h1>Nozordari</h1>Your shop’s money, stock and customers in one place.</header><main>
 <nav>{tabs.map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}
  <button onClick={()=>setDb(demo())}>Reset demo</button></nav>
 <h2>{tab}</h2>
 {tab==="Today"&&<>{stats([["Money owed",tk(sum(unpaid)),"amber"],["Overdue",tk(sum(over)),"red"],["Collected",tk(sum(paid)),"green"],["Need reorder",low.length,"red"],["Follow-ups due",due.length,"amber"],["Open complaints",open.length,"red"]])}
  <h3>What to do next</h3>{actions.length?actions.map(([t,s],n)=><div className="row" key={n}><span>{s}</span><button onClick={()=>setTab(t)}>Open {t}</button></div>):<p>All clear for today.</p>}</>}
 {tab==="Invoices"&&<>{stats([["Total billed",tk(sum(db.invoices)),""],["Still owed",tk(sum(unpaid)),"amber"],["Overdue",tk(sum(over)),"red"],["Paid",tk(sum(paid)),"green"]])}
  <Add label="Add invoice" fields={[["name","Customer","text"],["amount","Amount","number"],["due","Due date","date"]]} onAdd={v=>add("invoices",{...v,paid:false})}/>
  {db.invoices.map(i=>{const late=!i.paid&&i.due<day();return <div key={i.id} className={"row"+(late?" bad":"")}>
   <span><b>{i.name}</b> {tk(i.amount)}, due {i.due} ({i.paid?"paid":late?"overdue":"unpaid"})</span>
   {!i.paid&&<span>{wa(`Hello ${i.name}, a friendly reminder: ${tk(i.amount)} is due on ${i.due}.`)} <button onClick={()=>edit("invoices",i.id,{paid:true})}>Mark paid</button></span>}</div>})}</>}
 {tab==="Stock"&&<>{stats([["Items tracked",db.items.length,""],["Need reorder",low.length,"red"],["Healthy",db.items.length-low.length,"green"]])}<Add label="Add item" fields={[["name","Item","text"],["stock","In stock","number"],["price","Price","number"],["daily","Sold per day","number"],["lead","Delivery days","number"],["safety","Safety stock","number"]]} onAdd={v=>add("items",v)}/>
  {db.items.map(i=><div key={i.id} className={"row"+(i.stock<=point(i)?" bad":"")}>
   <span><b>{i.name}</b>: {i.stock} left, reorder at {point(i)} {i.stock<=point(i)&&<b className="red">(order {order(i)})</b>}</span>
   <meter aria-label={i.name+" stock"} min={0} max={Math.max(80,i.stock)} low={point(i)+1} high={point(i)+2} optimum={80} value={i.stock}/>
   <button disabled={!i.stock} onClick={()=>{edit("items",i.id,{stock:i.stock-1});add("invoices",{name:"Credit sale: "+i.name,amount:i.price,due:day(7),paid:false})}}>Sell 1 on credit</button></div>)}</>}
 {tab==="Pricing"&&<><div className="row">{([["cost","Cost per unit"],["margin","Profit margin %"],["fixed","Monthly fixed costs"],["sold","Expected units sold"]] as const).map(([k,l])=>
   <label key={k}>{l}<input type="number" min={0} value={p[k]} onChange={e=>setP({...p,[k]:Number(e.target.value)})}/></label>)}</div>
  {valid?<>{stats([["Selling price",tk(price),"green"],["Unit cost",tk(p.cost),"amber"],["Break-even",units+" units","green"],[profit<0?"Monthly loss":"Monthly profit",tk(Math.abs(profit)),profit<0?"red":"green"]])}
   <svg viewBox="0 0 560 240" role="img" aria-label={`Sales meet total cost at ${units} units`}><path d="M40 10V220H550" fill="none" stroke="#567"/>
    <line x1={X(0)} y1={Y(0)} x2={X(max)} y2={Y(price*max)} stroke="#067a55" strokeWidth="4"/>
    <line x1={X(0)} y1={Y(p.fixed)} x2={X(max)} y2={Y(p.fixed+p.cost*max)} stroke="#c9303e" strokeWidth="4"/>
    <circle cx={X(units)} cy={Y(units*price)} r="7"/></svg>
   <p><span className="green">Green: sales</span>, <span className="red">red: total cost</span>. {tk(p.fixed)} ÷ ({tk(price)} − {tk(p.cost)}) = {units} units.</p></>:<p>Enter a cost above 0 and a margin between 1 and 99.</p>}</>}
 {tab==="Leads"&&<>{stats([["Total leads",db.leads.length,""],["Follow up today",due.length,"red"],["Contacted",db.leads.filter(l=>l.contacted).length,"green"]])}<Add label="Add lead" fields={[["name","Name","text"],["note","Interest","text"],["next","Follow-up date","date"]]} onAdd={v=>add("leads",{...v,contacted:""})}/>
  {db.leads.map(l=><div key={l.id} className={"row"+(due.includes(l)?" bad":"")}>
   <span><b>{l.name}</b>: {l.note}. {l.next?`Follow up ${l.next}`:"Done"}</span>
   {l.next&&<span>{wa(`Hello ${l.name}, following up about: ${l.note}`)} <button onClick={()=>edit("leads",l.id,{next:day(3),contacted:day()})}>Contacted, again in 3 days</button> <button onClick={()=>edit("leads",l.id,{next:""})}>Close</button></span>}</div>)}</>}
 {tab==="Complaints"&&<><textarea rows={3} maxLength={1000} value={text} onChange={e=>setText(e.target.value)} placeholder="Paste a customer message, e.g. Product ta nosto chilo"/>
  <button disabled={busy||!text.trim()} onClick={check}>{busy?"Checking…":"Check message"}</button> {err}
  {stats([["Messages",db.messages.length,""],["Open complaints",open.length,"red"]])}
  {[...db.messages].sort((a,b)=>Number(b.complaint&&!b.done)-Number(a.complaint&&!a.done)).map(m=><div key={m.id} className={"row"+(m.complaint&&!m.done?" bad":"")}>
   <span style={{width:"100%"}}>“{m.text}” <b className={m.complaint?"red":"green"}>{m.type}</b> (checked by {m.source})</span>
   <textarea aria-label="Reply draft" value={m.reply} onChange={e=>edit("messages",m.id,{reply:e.target.value})}/>
   {wa(m.reply)}<button disabled={m.done} onClick={()=>edit("messages",m.id,{done:true})}>{m.done?"Resolved":"Mark resolved"}</button></div>)}</>}
 </main></>}
