import { useState, useEffect, useRef, useCallback } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

function usePersistState(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initial;
    } catch { return initial; }
  });
  const setAndPersist = useCallback((v) => {
    setVal(prev => {
      const next = typeof v === "function" ? v(prev) : v;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);
  return [val, setAndPersist];
}

const MATERIAL_ICONS = {
  restaurant:"restaurant", directionsCar:"directions_car", movieCat:"movie", healthAndSafety:"health_and_safety",
  checkroom:"checkroom", house:"home", school:"school", category:"category", bolt:"bolt", waterDrop:"water_drop",
  wifi:"wifi", mobile:"mobile", accountBalance:"account_balance", creditCard:"credit_card", tv:"tv",
  shoppingCart:"shopping_cart", sportsEsports:"sports_esports", flight:"flight", work:"work",
};

const DEFAULT_CATS = [
  {id:"Comida",label:"Comida",icon:"restaurant",color:"#2a78d6",fixed:true},
  {id:"Transporte",label:"Transporte",icon:"directionsCar",color:"#1baf7a",fixed:true},
  {id:"Entretenimiento",label:"Entretenimiento",icon:"movieCat",color:"#eda100",fixed:true},
  {id:"Salud",label:"Salud",icon:"healthAndSafety",color:"#e34948",fixed:true},
  {id:"Ropa",label:"Ropa",icon:"checkroom",color:"#e87ba4",fixed:true},
  {id:"Hogar",label:"Hogar",icon:"house",color:"#4a3aa7",fixed:true},
  {id:"Educación",label:"Educación",icon:"school",color:"#1baf7a",fixed:true},
  {id:"Otros",label:"Otros",icon:"category",color:"#898781",fixed:true},
];

const SEC_QUESTIONS=[
  "¿Cuál es el nombre de tu primera mascota?",
  "¿En qué ciudad naciste?",
  "¿Cuál es tu comida favorita?",
  "¿Cuál es el nombre de tu mejor amigo de la infancia?",
];

const fmt = (n) => `S/ ${Number(n).toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const today = () => new Date().toISOString().slice(0,10);
const monthOf = (d) => d.slice(0,7);
const curMonth = () => today().slice(0,7);
const diffDays = (dateStr) => {
  const now=new Date(); now.setHours(0,0,0,0);
  return Math.round((new Date(dateStr+"T00:00:00")-now)/(1000*60*60*24));
};
const nextDueDate = (dateStr,freq) => {
  const dd=new Date(dateStr+"T00:00:00");
  if(freq==="semanal") dd.setDate(dd.getDate()+7);
  else if(freq==="anual") dd.setFullYear(dd.getFullYear()+1);
  else dd.setMonth(dd.getMonth()+1);
  return dd.toISOString().slice(0,10);
};
const MESES_ES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const formatDateEs = (dateStr) => {
  const dd=new Date(dateStr+"T00:00:00");
  return `${dd.getDate()} de ${MESES_ES[dd.getMonth()]}, ${dd.getFullYear()}`;
};
const FONT_DISPLAY = '"Chivo", system-ui, sans-serif';
const FONT_BODY = '"PP Neue Montreal", system-ui, sans-serif';
function marcarPagado(p,setPagos){
  setPagos(ps=>ps.map(x=>{
    if(x.id!==p.id) return x;
    if(x.recurrente){
      return {...x,dueDate:nextDueDate(x.dueDate,x.frecuencia),lastPaidDate:today(),pagado:false};
    }
    return {...x,pagado:true};
  }));
}

function playBeep(type){
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const notes=type==="success"?[523,659,784]:[440,370];
    notes.forEach((freq,i)=>{
      const o=ctx.createOscillator();
      const g=ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.frequency.value=freq;
      o.type=type==="success"?"sine":"square";
      g.gain.setValueAtTime(0.18,ctx.currentTime+i*0.15);
      g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+i*0.15+0.2);
      o.start(ctx.currentTime+i*0.15);
      o.stop(ctx.currentTime+i*0.15+0.25);
    });
  }catch(e){}
}

function Icon({name,size,color,strokeWidth}){
  const sz=size||18;
  const col=color||"currentColor";
  const sw=strokeWidth||1.8;
  const p={width:sz,height:sz,viewBox:"0 0 24 24",fill:"none",stroke:col,strokeWidth:sw,strokeLinecap:"round",strokeLinejoin:"round"};
  if(name==="home") return <svg {...p}><path d="M3 11l9-8 9 8M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"/></svg>;
  if(name==="list") return <svg {...p}><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.2" fill={col} stroke="none"/><circle cx="3.5" cy="12" r="1.2" fill={col} stroke="none"/><circle cx="3.5" cy="18" r="1.2" fill={col} stroke="none"/></svg>;
  if(name==="card") return <svg {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 9.5h19"/></svg>;
  if(name==="target") return <svg {...p}><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8" fill={col} stroke="none"/></svg>;
  if(name==="calendar") return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 3v4M16 3v4"/></svg>;
  if(name==="star") return <svg {...p}><path d="M12 3.5l2.6 5.6 6 0.7-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6-4.4-4.2 6-0.7z"/></svg>;
  if(name==="menu") return <svg {...p}><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
  if(name==="moon") return <svg {...p}><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>;
  if(name==="sun") return <svg {...p}><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>;
  if(name==="arrowUpRight") return <svg {...p}><path d="M7 17L17 7M9 7h8v8"/></svg>;
  if(name==="arrowDownLeft") return <svg {...p}><path d="M17 7L7 17M15 17H7V9"/></svg>;
  if(name==="plus") return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
  if(name==="more") return <svg {...p}><circle cx="5" cy="12" r="1.3" fill={col} stroke="none"/><circle cx="12" cy="12" r="1.3" fill={col} stroke="none"/><circle cx="19" cy="12" r="1.3" fill={col} stroke="none"/></svg>;
  if(name==="bell") return <svg {...p}><path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13 6 9zM10 17.5a2 2 0 0 0 4 0"/></svg>;
  if(name==="alertTriangle") return <svg {...p}><path d="M12 4.5L21 19H3L12 4.5zM12 10v4M12 16.5h.01"/></svg>;
  if(name==="check") return <svg {...p}><path d="M5 13l4 4L19 7"/></svg>;
  if(name==="edit") return <svg {...p}><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>;
  if(name==="trash") return <svg {...p}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/></svg>;
  if(name==="trophy") return <svg {...p}><path d="M8 4h8v3a4 4 0 0 1-8 0V4zM6 5H4a2 2 0 0 0 2 4M18 5h2a2 2 0 0 1-2 4M12 11v5M8.5 20h7M9 16h6l.5 4h-7z"/></svg>;
  if(name==="lock") return <svg {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5"/></svg>;
  if(name==="unlock") return <svg {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M7.5 10.5V7a4.5 4.5 0 0 1 8-2.6"/></svg>;
  if(name==="backspace") return <svg {...p}><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z"/><path d="M13.5 9.5l5 5M18.5 9.5l-5 5"/></svg>;
  if(MATERIAL_ICONS[name]) return <span className="material-symbols-outlined" style={{fontSize:sz,color:col,lineHeight:1}}>{MATERIAL_ICONS[name]}</span>;
  if(!name) return null;
  return <span style={{fontSize:sz,lineHeight:1}}>{name}</span>;
}

function PinDots({filled,color,errorColor,error}){
  return (
    <div style={{display:"flex",gap:14,justifyContent:"center",marginBottom:28}}>
      {[0,1,2,3].map((i)=>(
        <div key={i} style={{width:14,height:14,borderRadius:"50%",background:i<filled?(error?errorColor:color):"transparent",border:`2px solid ${error?errorColor:color}`,transition:"background .15s"}}/>
      ))}
    </div>
  );
}

function Keypad({onPress,onBackspace,theme}){
  const text=theme.text, surf=theme.surf, border=theme.border;
  const row1=["1","2","3"];
  const row2=["4","5","6"];
  const row3=["7","8","9"];
  const renderKey=(k)=>(
    <button key={k} onClick={()=>onPress(k)} style={{width:64,height:64,borderRadius:"50%",border:`0.5px solid ${border}`,background:surf,fontSize:22,fontWeight:500,color:text,cursor:"pointer"}}>{k}</button>
  );
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14,alignItems:"center"}}>
      <div style={{display:"flex",gap:14}}>{row1.map(renderKey)}</div>
      <div style={{display:"flex",gap:14}}>{row2.map(renderKey)}</div>
      <div style={{display:"flex",gap:14}}>{row3.map(renderKey)}</div>
      <div style={{display:"flex",gap:14}}>
        <div style={{width:64,height:64}}/>
        {renderKey("0")}
        <button onClick={onBackspace} style={{width:64,height:64,borderRadius:"50%",border:"none",background:"none",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:text}}><Icon name="backspace" size={20}/></button>
      </div>
    </div>
  );
}

function PinSetupScreen({theme,onComplete}){
  const text=theme.text, textMuted=theme.textMuted, surf1=theme.surf1, border=theme.border, accent=theme.accent, danger=theme.danger, bg=theme.bg;
  const [step,setStep]=useState("enterPin");
  const [firstPin,setFirstPin]=useState("");
  const [entry,setEntry]=useState("");
  const [error,setError]=useState(false);
  const [qIndex,setQIndex]=useState(0);
  const [answer,setAnswer]=useState("");

  const handlePress=(d)=>{
    if(error) setError(false);
    if(entry.length>=4) return;
    const ne=entry+d;
    setEntry(ne);
    if(ne.length===4){
      if(step==="enterPin"){
        setFirstPin(ne);
        setTimeout(()=>{setEntry("");setStep("confirmPin");},150);
      } else if(step==="confirmPin"){
        if(ne===firstPin){
          setTimeout(()=>setStep("question"),150);
        } else {
          setError(true);
          setTimeout(()=>{setEntry("");setError(false);setStep("enterPin");setFirstPin("");},700);
        }
      }
    }
  };
  const handleBackspace=()=>setEntry(e=>e.slice(0,-1));

  if(step==="question") return (
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100dvh",background:bg,display:"flex",flexDirection:"column",justifyContent:"center",padding:"0 24px"}}>
      <Icon name="lock" size={28} color={accent}/>
      <h2 style={{margin:"16px 0 6px",fontSize:20,fontWeight:600,color:text}}>Pregunta de seguridad</h2>
      <p style={{margin:"0 0 20px",fontSize:13,color:textMuted}}>La usaremos para ayudarte a recuperar tu PIN si lo olvidas</p>
      <label style={{fontSize:12,color:textMuted}}>Elige una pregunta</label>
      <select value={qIndex} onChange={e=>setQIndex(Number(e.target.value))} style={{display:"block",width:"100%",margin:"6px 0 14px",padding:"10px",borderRadius:8,border:`0.5px solid ${border}`,fontSize:13,background:surf1,color:text}}>
        {SEC_QUESTIONS.map((q,i)=><option key={i} value={i}>{q}</option>)}
      </select>
      <label style={{fontSize:12,color:textMuted}}>Tu respuesta</label>
      <input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Escribe tu respuesta" style={{display:"block",width:"100%",boxSizing:"border-box",margin:"6px 0 24px",padding:"10px",borderRadius:8,border:`0.5px solid ${border}`,fontSize:14,background:surf1,color:text}}/>
      <button onClick={()=>{
        if(!answer.trim()) return;
        onComplete({pin:firstPin,secQuestion:SEC_QUESTIONS[qIndex],secAnswer:answer.trim().toLowerCase()});
      }} style={{padding:"13px",borderRadius:10,border:"none",background:accent,color:"#fff",fontWeight:500,fontSize:14,cursor:"pointer"}}>Finalizar y entrar</button>
    </div>
  );

  return (
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100dvh",background:bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"0 20px"}}>
      <Icon name="lock" size={32} color={accent}/>
      <h2 style={{margin:"16px 0 6px",fontSize:20,fontWeight:600,color:text}}>{step==="enterPin"?"Crea tu PIN":"Confirma tu PIN"}</h2>
      <p style={{margin:"0 0 24px",fontSize:13,color:textMuted,textAlign:"center"}}>{step==="enterPin"?"Elige un código de 4 dígitos para proteger tu app":"Vuelve a escribir el mismo PIN"}</p>
      <PinDots filled={entry.length} color={accent} errorColor={danger} error={error}/>
      {error && <p style={{margin:"-18px 0 18px",fontSize:12,color:danger}}>Los PIN no coinciden, intenta de nuevo</p>}
      <Keypad onPress={handlePress} onBackspace={handleBackspace} theme={theme}/>
    </div>
  );
}

function LockedScreen({theme,realPin,onUnlock,onForgot}){
  const text=theme.text, textMuted=theme.textMuted, accent=theme.accent, danger=theme.danger, bg=theme.bg;
  const [entry,setEntry]=useState("");
  const [error,setError]=useState(false);

  const handlePress=(d)=>{
    if(error) setError(false);
    if(entry.length>=4) return;
    const ne=entry+d;
    setEntry(ne);
    if(ne.length===4){
      if(ne===realPin){
        setTimeout(()=>onUnlock(),100);
      } else {
        setError(true);
        setTimeout(()=>{setEntry("");setError(false);},600);
      }
    }
  };
  const handleBackspace=()=>setEntry(e=>e.slice(0,-1));

  return (
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100dvh",background:bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"0 20px"}}>
      <div style={{width:56,height:56,borderRadius:"50%",background:`linear-gradient(135deg,${accent},#7c3aed)`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}><Icon name="lock" size={22} color="#fff"/></div>
      <h2 style={{margin:"0 0 6px",fontSize:20,fontWeight:600,color:text}}>Ingresa tu PIN</h2>
      <p style={{margin:"0 0 24px",fontSize:13,color:textMuted}}>Desbloquea FinanzasApp</p>
      <PinDots filled={entry.length} color={accent} errorColor={danger} error={error}/>
      {error && <p style={{margin:"-18px 0 18px",fontSize:12,color:danger}}>PIN incorrecto, intenta de nuevo</p>}
      <Keypad onPress={handlePress} onBackspace={handleBackspace} theme={theme}/>
      <button onClick={onForgot} style={{marginTop:24,background:"none",border:"none",color:accent,fontSize:13,cursor:"pointer"}}>¿Olvidaste tu PIN?</button>
    </div>
  );
}

function RecoverScreen({theme,secQuestion,secAnswer,onRecovered,onBack}){
  const text=theme.text, textMuted=theme.textMuted, textSec=theme.textSec, surf1=theme.surf1, border=theme.border, accent=theme.accent, danger=theme.danger, bg=theme.bg;
  const [answer,setAnswer]=useState("");
  const [error,setError]=useState(false);

  return (
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100dvh",background:bg,display:"flex",flexDirection:"column",justifyContent:"center",padding:"0 24px"}}>
      <Icon name="unlock" size={28} color={accent}/>
      <h2 style={{margin:"16px 0 6px",fontSize:20,fontWeight:600,color:text}}>Recuperar PIN</h2>
      <p style={{margin:"0 0 20px",fontSize:13,color:textMuted}}>{secQuestion}</p>
      <input value={answer} onChange={e=>{setAnswer(e.target.value);setError(false);}} placeholder="Tu respuesta" style={{display:"block",width:"100%",boxSizing:"border-box",margin:"6px 0 8px",padding:"10px",borderRadius:8,border:`0.5px solid ${error?danger:border}`,fontSize:14,background:surf1,color:text}}/>
      {error && <p style={{margin:"0 0 16px",fontSize:12,color:danger}}>Respuesta incorrecta, intenta de nuevo</p>}
      <div style={{display:"flex",gap:10,marginTop:error?0:16}}>
        <button onClick={onBack} style={{flex:1,padding:"12px",borderRadius:10,border:`0.5px solid ${border}`,background:"none",color:textSec,cursor:"pointer",fontSize:13}}>Volver</button>
        <button onClick={()=>{
          if(answer.trim().toLowerCase()===secAnswer){
            onRecovered();
          } else {
            setError(true);
          }
        }} style={{flex:1,padding:"12px",borderRadius:10,border:"none",background:accent,color:"#fff",fontWeight:500,cursor:"pointer",fontSize:13}}>Verificar</button>
      </div>
    </div>
  );
}

function ResetPinScreen({theme,onDone}){
  const text=theme.text, textMuted=theme.textMuted, accent=theme.accent, danger=theme.danger, bg=theme.bg;
  const [step,setStep]=useState("enterPin");
  const [firstPin,setFirstPin]=useState("");
  const [entry,setEntry]=useState("");
  const [error,setError]=useState(false);

  const handlePress=(d)=>{
    if(error) setError(false);
    if(entry.length>=4) return;
    const ne=entry+d;
    setEntry(ne);
    if(ne.length===4){
      if(step==="enterPin"){
        setFirstPin(ne);
        setTimeout(()=>{setEntry("");setStep("confirmPin");},150);
      } else {
        if(ne===firstPin){
          setTimeout(()=>onDone(ne),150);
        } else {
          setError(true);
          setTimeout(()=>{setEntry("");setError(false);setStep("enterPin");setFirstPin("");},700);
        }
      }
    }
  };
  const handleBackspace=()=>setEntry(e=>e.slice(0,-1));

  return (
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100dvh",background:bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"0 20px"}}>
      <Icon name="lock" size={32} color={accent}/>
      <h2 style={{margin:"16px 0 6px",fontSize:20,fontWeight:600,color:text}}>{step==="enterPin"?"Crea un nuevo PIN":"Confirma tu nuevo PIN"}</h2>
      <p style={{margin:"0 0 24px",fontSize:13,color:textMuted,textAlign:"center"}}>{step==="enterPin"?"Elige un nuevo código de 4 dígitos":"Vuelve a escribirlo para confirmar"}</p>
      <PinDots filled={entry.length} color={accent} errorColor={danger} error={error}/>
      {error && <p style={{margin:"-18px 0 18px",fontSize:12,color:danger}}>Los PIN no coinciden, intenta de nuevo</p>}
      <Keypad onPress={handlePress} onBackspace={handleBackspace} theme={theme}/>
    </div>
  );
}

function AuthGate({theme,children}){
  const [pin,setPin]=usePersistState("fa_pin","");
  const [secQuestion,setSecQuestion]=usePersistState("fa_secQ","");
  const [secAnswer,setSecAnswer]=usePersistState("fa_secA","");
  const [stage,setStage]=useState(()=>pin?"locked":"setup");

  if(stage==="setup"){
    return <PinSetupScreen theme={theme} onComplete={(data)=>{
      setPin(data.pin);
      setSecQuestion(data.secQuestion);
      setSecAnswer(data.secAnswer);
      setStage("unlocked");
    }}/>;
  }
  if(stage==="locked"){
    return <LockedScreen theme={theme} realPin={pin} onUnlock={()=>setStage("unlocked")} onForgot={()=>setStage("recover")}/>;
  }
  if(stage==="recover"){
    return <RecoverScreen theme={theme} secQuestion={secQuestion} secAnswer={secAnswer} onRecovered={()=>setStage("resetPin")} onBack={()=>setStage("locked")}/>;
  }
  if(stage==="resetPin"){
    return <ResetPinScreen theme={theme} onDone={(newPin)=>{setPin(newPin);setStage("unlocked");}}/>;
  }
  return children(()=>setStage("locked"));
}

export default function App(){
  const [dark,setDark]=usePersistState("fa_dark",false);
  const [tab,setTab]=useState("dashboard");
  const [cards,setCards]=usePersistState("fa_cards",[]);
  const [txs,setTxs]=usePersistState("fa_txs",[]);
  const [budgets,setBudgets]=usePersistState("fa_budgets",{"Comida":0,"Transporte":0,"Entretenimiento":0,"Salud":0,"Ropa":0,"Hogar":0,"Educación":0,"Otros":0});
  const [budgetAlerts,setBudgetAlerts]=usePersistState("fa_budgetAlerts",{"Comida":80,"Transporte":80,"Entretenimiento":80,"Salud":80,"Ropa":80,"Hogar":80,"Educación":80,"Otros":80});
  const [cats,setCats]=usePersistState("fa_cats",DEFAULT_CATS);
  useEffect(()=>{
    setCats(cs=>cs.map(c=>{
      const def=DEFAULT_CATS.find(d=>d.id===c.id);
      return def&&def.icon!==c.icon?{...c,icon:def.icon}:c;
    }));
  },[]);
  const [metas,setMetas]=usePersistState("fa_metas",[]);
  const [pagos,setPagos]=usePersistState("fa_pagos",[]);
  const [modal,setModal]=useState(null);
  const [alerts,setAlerts]=useState([]);
  const [shownAlerts,setShownAlerts]=useState(new Set());
  const [visibleAlerts,setVisibleAlerts]=useState([]);
  const [userName,setUserName]=usePersistState("fa_userName","Alfonso Ramos");
  const prevAlerts=useRef([]);

  const monthTxs=txs.filter(t=>monthOf(t.date)===curMonth());
  const ingresos=monthTxs.filter(t=>t.amount>0).reduce((a,t)=>a+t.amount,0);
  const gastos=Math.abs(monthTxs.filter(t=>t.amount<0).reduce((a,t)=>a+t.amount,0));
  const balance=ingresos-gastos;
  const gastosCat={};
  cats.forEach(c=>{gastosCat[c.id]=Math.abs(monthTxs.filter(t=>t.amount<0&&t.cat===c.id).reduce((a,t)=>a+t.amount,0));});

  const cardBalance=(cid)=>{
    const card=cards.find(c=>c.id===cid);
    if(!card) return 0;
    const spent=Math.abs(txs.filter(t=>t.cardId===cid&&t.amount<0).reduce((a,t)=>a+t.amount,0));
    const earned=txs.filter(t=>t.cardId===cid&&t.amount>0).reduce((a,t)=>a+t.amount,0);
    return card.type==="debito"?card.balance+earned-spent:card.balance+spent;
  };

  useEffect(()=>{
    const newAlerts=[];
    cards.forEach(c=>{
      const used=cardBalance(c.id);
      if(c.type==="credito"&&c.limit){
        const avail=c.limit-used;
        if(c.alertThreshold&&avail<=c.alertThreshold) newAlerts.push({id:`card-${c.id}`,type:"danger",msg:`${c.name}: solo te quedan ${fmt(avail)} disponibles`,iconType:"card"});
      } else {
        const bal=cardBalance(c.id);
        if(c.alertThreshold&&bal<=c.alertThreshold) newAlerts.push({id:`card-${c.id}`,type:"danger",msg:`${c.name}: saldo bajo, te quedan ${fmt(bal)}`,iconType:"card"});
      }
    });
    metas.forEach(m=>{
      const pct=m.saved/m.goal*100;
      if(pct>=90&&pct<100) newAlerts.push({id:`meta-${m.id}`,type:"success",msg:`"${m.name}": ¡casi llegas! (${pct.toFixed(0)}%)`,iconType:"target"});
      if(pct>=100) newAlerts.push({id:`meta-${m.id}`,type:"success",msg:`"${m.name}": ¡meta cumplida!`,iconType:"trophy"});
    });
    pagos.filter(p=>!p.pagado).forEach(p=>{
      const days=diffDays(p.dueDate);
      if(days<0) newAlerts.push({id:`pago-${p.id}-${p.dueDate}`,type:"danger",msg:`"${p.name}" venció hace ${Math.abs(days)} día${Math.abs(days)!==1?"s":""}`,iconType:"alertTriangle"});
      else if(days<=p.alertDays) newAlerts.push({id:`pago-${p.id}-${p.dueDate}`,type:"warn",msg:`"${p.name}" vence en ${days} día${days!==1?"s":""}${p.amount?` · ${fmt(p.amount)}`:""}`,iconType:"bell"});
    });
    const prevIds=prevAlerts.current.map(a=>a.id).join(",");
    const newIds=newAlerts.map(a=>a.id).join(",");
    if(newIds!==prevIds){
      const added=newAlerts.filter(a=>!prevAlerts.current.find(p=>p.id===a.id));
      if(added.length){
        if(added.some(a=>a.type==="success")) playBeep("success");
        else playBeep("warn");
        const trulyNew=added.filter(a=>!shownAlerts.has(a.id));
        if(trulyNew.length){
          setShownAlerts(s=>{const ns=new Set(s);trulyNew.forEach(a=>ns.add(a.id));return ns;});
          setVisibleAlerts(v=>[...v,...trulyNew]);
          trulyNew.forEach(a=>{setTimeout(()=>setVisibleAlerts(v=>v.filter(x=>x.id!==a.id)),4000);});
        }
      }
      prevAlerts.current=newAlerts;
      setAlerts(newAlerts);
    }
  },[txs,cards,metas,pagos]);

  const d=dark;
  const bg=d?"#0a0a0a":"#f5f5f0";
  const surf=d?"#161616":"#ffffff";
  const surf1=d?"#1f1f1f":"#ecebe6";
  const text=d?"#f7f7f2":"#0a0a0a";
  const textSec=d?"#a8a8a8":"#525252";
  const textMuted=d?"#6b6b6b":"#8a8a8a";
  const border=d?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)";
  const borderStrong=d?"rgba(255,255,255,0.15)":"rgba(0,0,0,0.15)";
  const accent=d?"#14b8a6":"#0d7377";
  const accentBg=d?"#0a2e2e":"#e6f4f4";
  const accentText=d?"#5eead4":"#0d5c5c";
  const success=d?"#22c55e":"#16a34a";
  const danger=d?"#ef4444":"#dc2626";
  const warning=d?"#f59e0b":"#d97706";
  const theme={d,bg,surf,surf1,text,textSec,textMuted,border,borderStrong,accent,accentBg,accentText,success,danger,warning};

  useEffect(()=>{document.body.style.background=bg},[bg]);

  const tabs=[
    {id:"dashboard",icon:"home"},
    {id:"txs",icon:"list"},
    {id:"cards",icon:"card"},
    {id:"budget",icon:"target"},
    {id:"metas",icon:"star"},
    {id:"pagos",icon:"calendar"},
  ];
  const navGlass=d?"rgba(15,15,15,0.75)":"rgba(255,255,255,0.65)";
  const tabIds=["dashboard","txs","cards","budget","metas","pagos"];
  const tabIdx=tabIds.indexOf(tab);
  const navRef=useRef(null);
  const [pillPos,setPillPos]=useState(0);

  useEffect(()=>{
    const el=navRef.current;
    if(!el) return;
    const calc=()=>{const pw=(el.offsetWidth-12)/6;setPillPos(tabIdx*pw);};
    calc();
    const ro=new ResizeObserver(calc);
    ro.observe(el);
    return ()=>ro.disconnect();
  },[tabIdx]);

  return (
    <AuthGate theme={theme}>
      {(lockApp)=>(
        <div style={{maxWidth:390,margin:"0 auto",fontFamily:FONT_BODY,fontVariantNumeric:"normal",letterSpacing:"-0.01em",color:text,minHeight:"100dvh",display:"flex",flexDirection:"column",background:bg,transition:"background .2s,color .2s"}}>
          <AlertBanner visibleAlerts={visibleAlerts} setVisibleAlerts={setVisibleAlerts} theme={theme}/>
          <div style={{flex:1,overflowY:"auto",paddingBottom:100}}>
            {tab==="dashboard" && <Dashboard ingresos={ingresos} gastos={gastos} balance={balance} txs={monthTxs} gastosCat={gastosCat} budgets={budgets} cards={cards} cardBalance={cardBalance} setModal={setModal} cats={cats} metas={metas} pagos={pagos} setPagos={setPagos} dark={dark} setDark={setDark} theme={theme} userName={userName} lockApp={lockApp}/>}
            {tab==="txs" && <Txs txs={txs} setTxs={setTxs} cards={cards} setModal={setModal} cats={cats} theme={theme}/>}
            {tab==="cards" && <Cards cards={cards} setCards={setCards} cardBalance={cardBalance} setModal={setModal} theme={theme}/>}
            {tab==="budget" && <Budget budgets={budgets} gastosCat={gastosCat} setBudgets={setBudgets} cats={cats} setCats={setCats} budgetAlerts={budgetAlerts} setBudgetAlerts={setBudgetAlerts} theme={theme}/>}
            {tab==="metas" && <Metas metas={metas} setMetas={setMetas} setModal={setModal} theme={theme}/>}
            {tab==="pagos" && <Pagos pagos={pagos} setPagos={setPagos} setModal={setModal} theme={theme} cats={cats}/>}
          </div>
          <nav ref={navRef} style={{position:"fixed",bottom:14,left:"50%",transform:"translateX(-50%)",width:"calc(100% - 32px)",maxWidth:358,background:navGlass,backdropFilter:"blur(16px)",WebkitBackdropFilter:"blur(16px)",border:`0.5px solid ${border}`,borderRadius:30,zIndex:10,padding:6,display:"flex"}}>
            <div style={{position:"absolute",top:0,left:6,width:`calc((100% - 12px) / 6)`,height:"100%",background:d?"#fff":"#0b0b0b",borderRadius:22,transform:`translateX(${pillPos}px)`,transition:"transform .35s cubic-bezier(.34,1.56,.64,1)"}}/>
            {tabs.map((t,i)=>{
              const active=tabIdx===i;
              const iconColor=active?(d?"#0b0b0b":"#fff"):textMuted;
              const dotBorder=active?(d?"#fff":"#0b0b0b"):bg;
              const hasPagoAlert=pagos.some(p=>!p.pagado&&diffDays(p.dueDate)<=7);
              return (
                <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:"12px 0",border:"none",borderRadius:22,background:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",zIndex:1}}>
                  <Icon name={t.icon} size={18} color={iconColor}/>
                  {t.id==="dashboard" && visibleAlerts.length>0 && <span style={{position:"absolute",top:6,right:"26%",width:7,height:7,borderRadius:"50%",background:danger,border:`1.5px solid ${dotBorder}`}}/>}
                  {t.id==="pagos" && hasPagoAlert && <span style={{position:"absolute",top:6,right:"26%",width:7,height:7,borderRadius:"50%",background:warning,border:`1.5px solid ${dotBorder}`}}/>}
                </button>
              );
            })}
          </nav>
          {modal && <Modal modal={modal} setModal={setModal} cards={cards} setCards={setCards} txs={txs} setTxs={setTxs} cats={cats} metas={metas} setMetas={setMetas} pagos={pagos} setPagos={setPagos} theme={theme} userName={userName} setUserName={setUserName}/>}
        </div>
      )}
    </AuthGate>
  );
}

function AlertBanner({visibleAlerts,setVisibleAlerts,theme}){
  const danger=theme.danger, warning=theme.warning, success=theme.success;
  if(!visibleAlerts.length) return null;
  const colorMap={danger:danger,warn:warning,success:success};
  const bgL={danger:"#fff0f0",warn:"#fffbea",success:"#f0fff4"};
  const bgD={danger:"#2a0a0a",warn:"#2a2000",success:"#0a2a0a"};
  return (
    <div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",width:"calc(100% - 32px)",maxWidth:358,zIndex:200,display:"flex",flexDirection:"column",gap:8}}>
      {visibleAlerts.map(a=>{
        const c=colorMap[a.type];
        const bgc=theme.d?bgD[a.type]:bgL[a.type];
        return (
          <div key={a.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:bgc,border:`0.5px solid ${c}`,borderRadius:12,padding:"10px 14px",animation:"slideDown .3s ease"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,flex:1}}>
              <Icon name={a.iconType||"alertTriangle"} size={16} color={c}/>
              <span style={{fontSize:12,color:c,fontWeight:500,lineHeight:1.4}}>{a.msg}</span>
            </div>
            <button onClick={()=>setVisibleAlerts(v=>v.filter(x=>x.id!==a.id))} style={{border:"none",background:"none",cursor:"pointer",color:c,fontSize:16,padding:"0 0 0 8px"}}>✕</button>
          </div>
        );
      })}
      <style>{"@keyframes slideDown{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}"}</style>
    </div>
  );
}

function Dashboard(props){
  const {ingresos,gastos,balance,txs,gastosCat,budgets,cards,cardBalance,setModal,cats,metas,pagos,setPagos,dark,setDark,theme,userName,lockApp}=props;
  const surf=theme.surf, surf1=theme.surf1, text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, border=theme.border, accent=theme.accent, success=theme.success, danger=theme.danger, warning=theme.warning;
  const hasGastos=cats.some(c=>gastosCat[c.id]>0);
  const pagosPendientes=pagos.filter(p=>!p.pagado&&diffDays(p.dueDate)<=7).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate));
  const pagosProximos=pagos.filter(p=>!p.pagado&&diffDays(p.dueDate)>7).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate));
  const [showPagos,setShowPagos]=useState(true);
  const [showTxs,setShowTxs]=useState(true);
  const [activeCard,setActiveCard]=useState(0);
  const cardScrollRef=useRef(null);
  const totalBudget=Object.values(budgets).reduce((a,b)=>a+Number(b||0),0);
  const limitPct=totalBudget>0?Math.min(gastos/totalBudget*100,100):0;
  const limitColor=limitPct>=90?danger:limitPct>=50?warning:success;

  return (
    <div style={{padding:"18px 16px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <button onClick={()=>setModal({type:"editHeader"})} style={{width:38,height:38,borderRadius:"50%",border:`0.5px solid ${border}`,background:surf,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><Icon name="menu" size={16} color={text}/></button>
        <div style={{display:"flex",gap:8}}>
          <button onClick={lockApp} style={{width:38,height:38,borderRadius:"50%",border:`0.5px solid ${border}`,background:surf,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><Icon name="lock" size={15} color={text}/></button>
          <button onClick={()=>setDark(v=>!v)} style={{width:38,height:38,borderRadius:"50%",border:`0.5px solid ${border}`,background:surf,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><Icon name={dark?"sun":"moon"} size={16} color={text}/></button>
          <div style={{width:38,height:38,borderRadius:"50%",background:accent,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:14,fontWeight:600}}>{userName.split(" ").map(w=>w[0]).slice(0,2).join("")}</div>
        </div>
      </div>
      <h1 style={{margin:"0 0 2px",fontSize:26,fontWeight:700,color:text,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Hola, {userName.split(" ")[0]}!</h1>
      <p style={{margin:"0 0 32px",fontSize:13,color:textMuted,letterSpacing:"normal"}}>{formatDateEs(today())}</p>

      <div style={{marginBottom:22,display:"flex",justifyContent:"space-between",alignItems:"stretch"}}>
        <div>
          <p style={{margin:0,fontSize:12,color:textMuted}}>Balance Total</p>
          <p style={{margin:"2px 0 0",fontSize:42,fontWeight:700,color:balance>0?text:balance<0?danger:textMuted,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>{fmt(balance).replace("S/ ","S/. ")}</p>
        </div>
        <div style={{textAlign:"right",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
          <div>
            <p style={{margin:0,fontSize:10,color:textMuted}}>Ingresos</p>
            <p style={{margin:"1px 0 0",fontSize:12,fontWeight:500,fontFamily:FONT_BODY,color:success}}>+{fmt(ingresos)}</p>
          </div>
          <div>
            <p style={{margin:0,fontSize:10,color:textMuted}}>Gastos</p>
            <p style={{margin:"1px 0 0",fontSize:12,fontWeight:500,fontFamily:FONT_BODY,color:danger}}>-{fmt(gastos)}</p>
          </div>
        </div>
      </div>

      {totalBudget>0 && (
        <div style={{marginBottom:22}}>
          <p style={{margin:"0 0 4px",fontSize:12,color:textMuted}}>Tu límite mensual</p>
          <p style={{margin:"0 0 10px",fontSize:20,fontWeight:600,color:text,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>{fmt(totalBudget)}</p>
          <div style={{height:8,borderRadius:4,background:surf1,marginBottom:6}}>
            <div style={{height:8,borderRadius:4,background:limitColor,width:`${limitPct}%`,transition:"width .3s"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:textMuted}}>
            <span>{fmt(gastos)} Utilizados</span>
            <span>{limitPct.toFixed(0)}%</span>
          </div>
        </div>
      )}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <h3 style={{margin:0,fontSize:14,fontWeight:500,color:textSec,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Tus tarjetas</h3>
        <button onClick={()=>setModal({type:"addCard"})} style={{width:28,height:28,borderRadius:"50%",border:`0.5px solid ${border}`,background:surf,display:"flex",alignItems:"center",justifyContent:"center",color:text,cursor:"pointer"}}><Icon name="plus" size={14}/></button>
      </div>
      {cards.length>0 && (
        <div style={{marginBottom:16}}>
          <div ref={cardScrollRef} onScroll={()=>{
            const el=cardScrollRef.current;
            if(!el) return;
            const idx=Math.round(el.scrollLeft/294);
            setActiveCard(Math.min(idx,cards.length-1));
          }} style={{overflowX:"auto",padding:"0 16px 8px 0",scrollbarWidth:"none",display:"flex",gap:14}}>
            {cards.map((c,i)=>(
              <div key={c.id} className="card-slide" onClick={()=>setModal({type:"editCard",card:c})} style={{
                background:c.color,borderRadius:20,padding:"20px 22px",color:"#fff",
                minWidth:280,flexShrink:0,
                boxShadow:"none",
                cursor:"pointer",
              }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28}}>
                  <Icon name="card" size={20} color="#fff"/>
                  <span style={{fontSize:13,fontWeight:500}}>{c.name}</span>
                </div>
                <div>
                  <p style={{margin:"0 0 2px",fontSize:11,opacity:.8}}>Saldo</p>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                    <p style={{margin:0,fontSize:26,fontWeight:700,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>{fmt(cardBalance(c.id))}</p>
                    <div style={{textAlign:"right"}}>
                      <p style={{margin:"0 0 2px",fontSize:10,opacity:.7}}>Tipo</p>
                      <p style={{margin:0,fontSize:12,fontWeight:500,textTransform:"capitalize"}}>{c.type==="credito"?"Crédito":"Débito"}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {cards.length>1 && (
            <div style={{display:"flex",gap:6,justifyContent:"center",marginTop:8}}>
              {cards.map((_,i)=>(
                <div key={i} style={{width:6,height:6,borderRadius:"50%",background:i===activeCard?"rgba(255,255,255,0.65)":"rgba(255,255,255,0.2)",transition:"all .2s"}}/>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:24}}>
        <QuickAction icon="arrowUpRight" label="Ingreso" onClick={()=>setModal({type:"addTx",isIncome:true})} theme={theme}/>
        <QuickAction icon="arrowDownLeft" label="Gasto" onClick={()=>setModal({type:"addTx",isIncome:false})} theme={theme}/>
        <QuickAction icon="card" label="Tarjeta" onClick={()=>setModal({type:"addCard"})} theme={theme}/>
        <QuickAction icon="calendar" label="Pago" onClick={()=>setModal({type:"addPago"})} theme={theme}/>
      </div>

      {metas.length>0 && (
        <div>
          <h3 style={{margin:"0 0 10px",fontSize:14,fontWeight:500,color:textSec,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Metas de ahorro</h3>
          <div style={{display:"flex",gap:10,overflowX:"auto",paddingBottom:8,marginBottom:16,scrollbarWidth:"none"}}>
            {metas.map(m=>{
              const pct=Math.min(m.saved/m.goal*100,100);
              return (
                <div key={m.id} style={{minWidth:150,background:surf,borderRadius:12,padding:"12px 14px",border:`0.5px solid ${border}`,flexShrink:0}}>
                  <p style={{margin:"0 0 6px",fontSize:18}}>{m.icon}</p>
                  <p style={{margin:"0 0 2px",fontSize:12,fontWeight:500,color:text}}>{m.name}</p>
                  <p style={{margin:"0 0 8px",fontSize:11,color:textMuted}}>{fmt(m.saved)} de {fmt(m.goal)}</p>
                  <div style={{height:5,borderRadius:3,background:surf1}}><div style={{height:5,borderRadius:3,background:pct>=100?success:m.color,width:`${pct}%`,transition:"width .3s"}}/></div>
                  <p style={{margin:"4px 0 0",fontSize:11,color:pct>=100?success:textMuted,fontWeight:pct>=100?600:400}}>{pct.toFixed(0)}%{pct>=100?" ✓":""}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {hasGastos && (
        <div>
          <h3 style={{margin:"0 0 10px",fontSize:14,fontWeight:500,color:textSec,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Gastos por categoría</h3>
          <div style={{marginBottom:16}}>
            {cats.filter(c=>gastosCat[c.id]>0).sort((a,b)=>gastosCat[b.id]-gastosCat[a.id]).slice(0,5).map(cat=>{
              const pct=budgets[cat.id]>0?Math.min(gastosCat[cat.id]/budgets[cat.id]*100,100):0;
              return (
                <div key={cat.id} style={{marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:4,color:text}}>
                    <span style={{display:"flex",alignItems:"center",gap:6}}><Icon name={cat.icon} size={14} color={text}/>{cat.label}</span>
                    <span style={{color:textSec}}>{fmt(gastosCat[cat.id])}{budgets[cat.id]>0 && <span style={{color:textMuted}}> / {fmt(budgets[cat.id])}</span>}</span>
                  </div>
                  {budgets[cat.id]>0 && <div style={{height:6,borderRadius:4,background:surf1}}><div style={{height:6,borderRadius:4,background:pct>=90?danger:cat.color,width:`${pct}%`,transition:"width .3s"}}/></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <h3 style={{margin:0,fontSize:14,fontWeight:500,color:textSec,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Pagos</h3>
        <button onClick={()=>setShowPagos(v=>!v)} style={{fontSize:12,padding:"5px 8px",borderRadius:8,border:`0.5px solid ${border}`,color:textMuted,background:"none",cursor:"pointer"}}>{showPagos?"▲":"▼"}</button>
      </div>
      {showPagos && (pagosPendientes.length===0 && pagosProximos.length===0
        ? <div style={{textAlign:"center",padding:"20px 0 8px",color:textMuted,marginBottom:8}}><p style={{margin:"0 0 4px",fontSize:22}}>📅</p><p style={{margin:0,fontSize:13}}>No tienes pagos registrados</p></div>
        : <div style={{marginBottom:16}}>
            {pagosPendientes.map(p=>{
              const days=diffDays(p.dueDate);
              const overdue=days<0;
              const color=overdue?danger:warning;
              const statusText=overdue?`Venció hace ${Math.abs(days)} día${Math.abs(days)!==1?"s":""}`:days===0?"Vence hoy":`Vence en ${days} día${days!==1?"s":""}`;
              const cat=cats.find(c=>c.id===p.cat)||cats[cats.length-1];
              return (
                <div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",background:surf,borderRadius:14,marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:40,height:40,borderRadius:"50%",background:surf1,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name={p.icon} size={18} color={text}/></div>
                    <div>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{p.name}</p>
                        {p.recurrente && <span style={{fontSize:9,padding:"2px 6px",borderRadius:6,background:surf1,color:textMuted,fontWeight:500}}>↻</span>}
                      </div>
                      <p style={{margin:"4px 0 0",fontSize:11,color:textMuted}}>{cat.label} · <span style={{color}}>{statusText}</span></p>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    {p.amount>0 && <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{fmt(p.amount)}</p>}
                    <button onClick={()=>marcarPagado(p,setPagos)} className="pago-btn" style={{fontSize:10,padding:"2px 7px",borderRadius:6,border:`0.5px solid ${success}`,color:success,background:"none",cursor:"pointer",marginTop:3,transition:"all .2s"}}>✓ Pagar</button>
                  </div>
                </div>
              );
            })}
            {pagosProximos.length>0 && (
              <div>
                <p style={{margin:"4px 0 8px",fontSize:11,color:textMuted,fontWeight:500}}>Próximos pagos</p>
                {pagosProximos.map(p=>{
                  const cat=cats.find(c=>c.id===p.cat)||cats[cats.length-1];
                  return (
                    <div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:surf,borderRadius:14,padding:"12px 14px",marginBottom:8}}>
                      <div style={{display:"flex",alignItems:"center",gap:12}}>
                        <div style={{width:40,height:40,borderRadius:"50%",background:surf1,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name={p.icon} size={18} color={text}/></div>
                        <div>
                          <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{p.name}</p>
                          <p style={{margin:"4px 0 0",fontSize:11,color:textMuted}}>{cat.label}</p>
                        </div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        {p.amount>0 && <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{fmt(p.amount)}</p>}
                        <p style={{margin:"1px 0 0",fontSize:11,color:textMuted}}>{formatDateEs(p.dueDate)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
      )}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <h3 style={{margin:0,fontSize:14,fontWeight:500,color:textSec,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Últimos movimientos</h3>
        <button onClick={()=>setShowTxs(v=>!v)} style={{fontSize:12,padding:"5px 8px",borderRadius:8,border:`0.5px solid ${border}`,color:textMuted,background:"none",cursor:"pointer"}}>{showTxs?"▲":"▼"}</button>
      </div>
      {showTxs && (txs.length===0
        ? <div style={{textAlign:"center",padding:"24px 0 8px",color:textMuted}}><p style={{margin:"0 0 4px",fontSize:22}}>💸</p><p style={{margin:0,fontSize:13}}>Aún no hay movimientos</p></div>
        : txs.slice(-5).reverse().map(t=><TxRow key={t.id} tx={t} cats={cats} theme={theme}/>)
      )}
    </div>
  );
}

function QuickAction({icon,label,onClick,theme}){
  return (
    <button onClick={onClick} className="qa-btn" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,background:"none",border:"none",cursor:"pointer"}}>
      <div className="qa-circle" style={{width:64,height:64,borderRadius:"50%",background:theme.surf,border:`0.5px solid ${theme.border}`,display:"flex",alignItems:"center",justifyContent:"center",color:theme.text,transition:"transform .2s ease,box-shadow .2s ease"}}><Icon name={icon} size={20}/></div>
      <span style={{fontSize:11,color:theme.textSec}}>{label}</span>
    </button>
  );
}

function TxRow({tx,cats,theme}){
  const text=theme.text, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, success=theme.success;
  const cat=cats.find(c=>c.id===tx.cat)||{icon:"category",label:tx.cat};
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:surf,borderRadius:14,padding:"12px 14px",marginBottom:8}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:40,height:40,borderRadius:"50%",background:surf1,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name={cat.icon} size={18} color={text}/></div>
        <div>
          <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{tx.desc}</p>
          <p style={{margin:"4px 0 0",fontSize:11,color:textMuted}}>{cat.label}</p>
        </div>
      </div>
      <div style={{textAlign:"right"}}>
        <p style={{margin:0,fontSize:14,fontWeight:500,color:tx.amount>0?success:text}}>{tx.amount>0?"+":""}{fmt(tx.amount)}</p>
        <p style={{margin:"1px 0 0",fontSize:11,color:textMuted}}>{tx.date}</p>
      </div>
    </div>
  );
}

function Txs({txs,setTxs,cards,setModal,cats,theme}){
  const text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, border=theme.border, accent=theme.accent, accentBg=theme.accentBg, accentText=theme.accentText, success=theme.success, danger=theme.danger;
  const [filter,setFilter]=useState("Todos");
  const [editingId,setEditingId]=useState(null);
  const [editForm,setEditForm]=useState({});
  const filtered=filter==="Todos"?[...txs].reverse():[...txs].filter(t=>t.cat===filter).reverse();

  const startEdit=(t)=>{
    setEditingId(t.id);
    setEditForm({desc:t.desc,amount:Math.abs(t.amount),isIncome:t.amount>0,cat:t.cat,date:t.date,cardId:t.cardId||""});
  };
  const saveEdit=()=>{
    const amt=editForm.isIncome?Math.abs(Number(editForm.amount)):-Math.abs(Number(editForm.amount));
    setTxs(ts=>ts.map(t=>t.id===editingId?{...t,desc:editForm.desc,amount:amt,cat:editForm.cat,date:editForm.date,cardId:editForm.cardId||null}:t));
    setEditingId(null);
  };

  const inp={width:"100%",boxSizing:"border-box",padding:"6px 8px",borderRadius:7,border:`0.5px solid ${theme.borderStrong}`,fontSize:12,background:theme.surf1,color:text,marginBottom:6};

  const monthKey=curMonth();
  const monthExpenseTxs=txs.filter(t=>monthOf(t.date)===monthKey&&t.amount<0);
  const pieData=cats.map(c=>({
    name:c.label,
    value:Math.abs(monthExpenseTxs.filter(t=>t.cat===c.id).reduce((a,t)=>a+t.amount,0)),
    color:c.color,
  })).filter(dd=>dd.value>0);
  const totalPie=pieData.reduce((a,dd)=>a+dd.value,0);

  const year=today().slice(0,4);
  const MESES=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const barData=MESES.map((m,i)=>{
    const mk=`${year}-${String(i+1).padStart(2,"0")}`;
    const total=Math.abs(txs.filter(t=>monthOf(t.date)===mk&&t.amount<0).reduce((a,t)=>a+t.amount,0));
    return {mes:m,gasto:total};
  });
  const hasBarData=barData.some(b=>b.gasto>0);

  const CustomPieTooltip=({active,payload})=>{
    if(active&&payload&&payload.length){
      const dd=payload[0].payload;
      const pct=totalPie>0?((dd.value/totalPie)*100).toFixed(0):0;
      return <div style={{background:theme.surf,border:`0.5px solid ${border}`,borderRadius:8,padding:"6px 10px",fontSize:12,color:text}}>{dd.name}: {fmt(dd.value)} ({pct}%)</div>;
    }
    return null;
  };
  const CustomBarTooltip=({active,payload,label})=>{
    if(active&&payload&&payload.length){
      return <div style={{background:theme.surf,border:`0.5px solid ${border}`,borderRadius:8,padding:"6px 10px",fontSize:12,color:text}}>{label}: {fmt(payload[0].value)}</div>;
    }
    return null;
  };

  return (
    <div style={{padding:"20px 16px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{margin:0,fontSize:20,fontWeight:500,color:text}}>Movimientos</h2>
        <button onClick={()=>setModal({type:"addTx"})} style={{background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:13}}>+ Nuevo</button>
      </div>

      {pieData.length>0 && (
        <div style={{background:theme.surf,borderRadius:16,border:`0.5px solid ${border}`,padding:"16px",marginBottom:18}}>
          <p style={{margin:"0 0 4px",fontSize:13,fontWeight:600,color:text}}>Distribución de gastos</p>
          <p style={{margin:"0 0 8px",fontSize:11,color:textMuted}}>Este mes · Total {fmt(totalPie)}</p>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:140,height:140,flexShrink:0}}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={36} outerRadius={62} paddingAngle={2}>
                    {pieData.map((entry,i)=><Cell key={i} fill={entry.color}/>)}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip/>}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{flex:1,display:"flex",flexDirection:"column",gap:6}}>
              {[...pieData].sort((a,b)=>b.value-a.value).slice(0,5).map(dd=>{
                const pct=totalPie>0?((dd.value/totalPie)*100).toFixed(0):0;
                return (
                  <div key={dd.name} style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:11}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span style={{width:8,height:8,borderRadius:"50%",background:dd.color,display:"inline-block"}}/>
                      <span style={{color:textSec}}>{dd.name}</span>
                    </div>
                    <span style={{color:textMuted,fontWeight:500}}>{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div style={{overflowX:"auto",display:"flex",gap:8,marginBottom:16,paddingBottom:2,scrollbarWidth:"none"}}>
        {["Todos",...cats.map(c=>c.id)].map(o=>{
          const cat=cats.find(c=>c.id===o);
          const active=filter===o;
          return (
            <button key={o} onClick={()=>setFilter(o)} style={{flexShrink:0,padding:"5px 12px",borderRadius:20,border:`0.5px solid ${active?accent:border}`,background:active?accentBg:"none",color:active?accentText:textSec,cursor:"pointer",fontSize:12,fontWeight:active?500:400,display:"flex",alignItems:"center",gap:5}}>
              {cat?<><Icon name={cat.icon} size={12}/>{cat.label}</>:"Todos"}
            </button>
          );
        })}
      </div>
      {filtered.length===0 && (
        <div style={{textAlign:"center",padding:"40px 0",color:textMuted}}><p style={{fontSize:22,margin:"0 0 6px"}}>💸</p><p style={{margin:0,fontSize:13}}>No hay movimientos</p></div>
      )}
      {filtered.map(t=>{
        const cat=cats.find(c=>c.id===t.cat)||{icon:"category",label:t.cat};
        const card=cards.find(c=>c.id===t.cardId);
        const isEditing=editingId===t.id;
        return (
          <div key={t.id}>
            {isEditing ? (
              <div style={{background:theme.surf,borderRadius:12,border:`0.5px solid ${accent}`,padding:"12px 14px",marginBottom:10}}>
                <p style={{margin:"0 0 8px",fontSize:12,fontWeight:600,color:text}}>Editar movimiento</p>
                <div style={{display:"flex",gap:8,marginBottom:6}}>
                  {["Gasto","Ingreso"].map(tp=>(
                    <button key={tp} onClick={()=>setEditForm(f=>({...f,isIncome:tp==="Ingreso"}))} style={{flex:1,padding:"6px",borderRadius:7,border:`0.5px solid ${editForm.isIncome===(tp==="Ingreso")?accent:border}`,background:editForm.isIncome===(tp==="Ingreso")?accentBg:"none",color:editForm.isIncome===(tp==="Ingreso")?accentText:textSec,cursor:"pointer",fontSize:12}}>{tp}</button>
                  ))}
                </div>
                <input value={editForm.desc} onChange={e=>setEditForm(f=>({...f,desc:e.target.value}))} style={inp} placeholder="Descripción"/>
                <input type="number" value={editForm.amount} onChange={e=>setEditForm(f=>({...f,amount:e.target.value}))} style={inp} placeholder="Monto"/>
                <select value={editForm.cat} onChange={e=>setEditForm(f=>({...f,cat:e.target.value}))} style={inp}>{cats.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>
                <select value={editForm.cardId||""} onChange={e=>setEditForm(f=>({...f,cardId:e.target.value?Number(e.target.value):null}))} style={inp}><option value="">Sin tarjeta</option>{cards.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <input type="date" value={editForm.date} onChange={e=>setEditForm(f=>({...f,date:e.target.value}))} style={{...inp,marginBottom:8}}/>
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>setEditingId(null)} style={{flex:1,padding:"7px",borderRadius:7,border:`0.5px solid ${border}`,background:"none",color:textSec,cursor:"pointer",fontSize:12}}>Cancelar</button>
                  <button onClick={saveEdit} style={{flex:1,padding:"7px",borderRadius:7,border:"none",background:accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:500}}>Guardar</button>
                  <button onClick={()=>{setTxs(ts=>ts.filter(x=>x.id!==t.id));setEditingId(null);}} style={{padding:"7px 10px",borderRadius:7,border:`0.5px solid ${danger}`,background:"none",color:danger,cursor:"pointer",fontSize:12}}><Icon name="trash" size={13}/></button>
                </div>
              </div>
            ) : (
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:`0.5px solid ${border}`}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <Icon name={cat.icon} size={18} color={text}/>
                  <div><p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{t.desc}</p><p style={{margin:0,fontSize:11,color:textMuted}}>{cat.label}{card?` · ${card.name}`:""}</p></div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{textAlign:"right"}}>
                    <p style={{margin:0,fontWeight:500,fontSize:14,color:t.amount>0?success:text}}>{t.amount>0?"+":""}{fmt(t.amount)}</p>
                    <p style={{margin:0,fontSize:11,color:textMuted}}>{t.date}</p>
                  </div>
                  <button onClick={()=>startEdit(t)} style={{padding:"4px",border:"none",background:"none",cursor:"pointer",color:textMuted}}><Icon name="edit" size={14}/></button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {hasBarData && (
        <div style={{background:theme.surf,borderRadius:16,border:`0.5px solid ${border}`,padding:"16px",marginTop:20,marginBottom:10}}>
          <p style={{margin:"0 0 4px",fontSize:13,fontWeight:600,color:text}}>Gastos por mes</p>
          <p style={{margin:"0 0 10px",fontSize:11,color:textMuted}}>Año {year}</p>
          <div style={{width:"100%",height:180}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{top:4,right:4,left:-20,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={border} vertical={false}/>
                <XAxis dataKey="mes" tick={{fontSize:10,fill:textMuted}} axisLine={{stroke:border}} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:textMuted}} axisLine={false} tickLine={false} width={50} tickFormatter={(v)=>v>=1000?`${(v/1000).toFixed(0)}k`:v}/>
                <Tooltip content={<CustomBarTooltip/>} cursor={{fill:theme.surf1}}/>
                <Bar dataKey="gasto" fill={accent} radius={[6,6,0,0]} maxBarSize={26}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function Cards({cards,setCards,cardBalance,setModal,theme}){
  const text=theme.text, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, border=theme.border, borderStrong=theme.borderStrong, accent=theme.accent, danger=theme.danger;
  const [editId,setEditId]=useState(null);
  const [ef,setEf]=useState({});
  const [editAlert,setEditAlert]=useState(null);
  const [alertVal,setAlertVal]=useState("");

  const startEdit=(c)=>{setEditId(c.id);setEf({name:c.name,type:c.type,limit:c.limit||"",balance:c.balance,cutDay:c.cutDay||""});};
  const saveEdit=()=>{setCards(cs=>cs.map(c=>c.id===editId?{...c,name:ef.name,type:ef.type,limit:ef.type==="credito"?Number(ef.limit):null,balance:Number(ef.balance),cutDay:ef.cutDay?Number(ef.cutDay):null}:c));setEditId(null);};
  const inp2={display:"block",width:"100%",boxSizing:"border-box",margin:"4px 0 10px",padding:"7px 10px",borderRadius:8,border:`0.5px solid ${borderStrong}`,fontSize:13,background:surf1,color:text};

  return (
    <div style={{padding:"20px 16px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <h2 style={{margin:0,fontSize:20,fontWeight:500,color:text}}>Mis tarjetas</h2>
        <button onClick={()=>setModal({type:"addCard"})} style={{background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:13}}>+ Agregar</button>
      </div>
      {cards.length===0 && <div style={{textAlign:"center",padding:"48px 0",color:textMuted}}><p style={{fontSize:32,margin:"0 0 10px"}}>💳</p><p style={{margin:0,fontSize:14}}>Agrega tu primera tarjeta</p></div>}
      {cards.map(c=>{
        const used=cardBalance(c.id);
        const pct=c.type==="credito"?Math.min(used/c.limit*100,100):null;
        const avail=c.type==="credito"?c.limit-used:used;
        const nearAlert=c.alertThreshold&&avail<=c.alertThreshold;
        return (
          <div key={c.id} style={{background:surf,borderRadius:16,border:`0.5px solid ${nearAlert?danger:border}`,marginBottom:16,overflow:"hidden"}}>
            <div style={{background:c.color,padding:"16px 20px",color:"#fff"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div><p style={{margin:"0 0 4px",fontSize:11,opacity:.8}}>{c.type==="credito"?"Tarjeta de crédito":"Tarjeta de débito"}</p><p style={{margin:0,fontSize:17,fontWeight:500}}>{c.name}</p></div>
                <button onClick={()=>startEdit(c)} style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:7,padding:"6px 10px",cursor:"pointer",color:"#fff",display:"flex",alignItems:"center",gap:5}}><Icon name="edit" size={13} color="#fff"/><span style={{fontSize:12}}>Editar</span></button>
              </div>
              <p style={{margin:"14px 0 0",fontSize:22,fontWeight:500}}>{fmt(used)}{c.type==="credito" && <span style={{fontSize:13,opacity:.7}}> de {fmt(c.limit)}</span>}</p>
            </div>

            {editId===c.id && (
              <div style={{padding:"14px 20px",borderBottom:`0.5px solid ${border}`}}>
                <p style={{margin:"0 0 10px",fontSize:13,fontWeight:600,color:text}}>Editar tarjeta</p>
                <label style={{fontSize:11,color:textMuted}}>Nombre</label>
                <input value={ef.name} onChange={e=>setEf(f=>({...f,name:e.target.value}))} style={inp2}/>
                <div style={{display:"flex",gap:8,marginBottom:10}}>
                  {["debito","credito"].map(tp=>(
                    <button key={tp} onClick={()=>setEf(f=>({...f,type:tp}))} style={{flex:1,padding:"7px",borderRadius:8,border:`0.5px solid ${ef.type===tp?accent:border}`,background:ef.type===tp?theme.accentBg:"none",color:ef.type===tp?theme.accentText:theme.textSec,cursor:"pointer",fontSize:12,textTransform:"capitalize"}}>{tp}</button>
                  ))}
                </div>
                {ef.type==="credito" && (<div><label style={{fontSize:11,color:textMuted}}>Límite de crédito (S/)</label><input type="number" value={ef.limit} onChange={e=>setEf(f=>({...f,limit:e.target.value}))} style={inp2}/></div>)}
                <label style={{fontSize:11,color:textMuted}}>{ef.type==="credito"?"Saldo actual usado (S/)":"Saldo actual (S/)"}</label>
                <input type="number" value={ef.balance} onChange={e=>setEf(f=>({...f,balance:e.target.value}))} style={inp2}/>
                {ef.type==="credito" && (<div><label style={{fontSize:11,color:textMuted}}>Día de corte</label><input type="number" min="1" max="31" value={ef.cutDay} onChange={e=>setEf(f=>({...f,cutDay:e.target.value}))} style={inp2}/></div>)}
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>setEditId(null)} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",color:theme.textSec,cursor:"pointer",fontSize:12}}>Cancelar</button>
                  <button onClick={saveEdit} style={{flex:1,padding:"8px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:500}}>Guardar</button>
                  <button onClick={()=>{setCards(cs=>cs.filter(x=>x.id!==c.id));setEditId(null);}} style={{padding:"8px 12px",borderRadius:8,border:`0.5px solid ${danger}`,background:"none",color:danger,cursor:"pointer",fontSize:12}}><Icon name="trash" size={13}/></button>
                </div>
              </div>
            )}

            <div style={{padding:"12px 20px 14px"}}>
              {c.type==="credito" && (
                <div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:textMuted,marginBottom:6}}><span>Usado</span><span>{pct?.toFixed(0)}%</span></div>
                  <div style={{height:8,borderRadius:4,background:surf1,marginBottom:10}}><div style={{height:8,borderRadius:4,background:pct>=80?danger:c.color,width:`${pct}%`,transition:"width .3s"}}/></div>
                  {c.cutDay && <p style={{margin:"0 0 10px",fontSize:12,color:textMuted}}>Día de corte: {c.cutDay}</p>}
                </div>
              )}
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:surf1,borderRadius:8,padding:"8px 12px"}}>
                <div style={{display:"flex",alignItems:"center",gap:6}}><Icon name="bell" size={14} color={text}/><span style={{fontSize:12,color:text}}>Alerta cuando {c.type==="credito"?"disponible":"saldo"} ≤</span></div>
                {editAlert===c.id ? (
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <span style={{fontSize:11,color:textMuted}}>S/</span>
                    <input type="number" value={alertVal} onChange={e=>setAlertVal(e.target.value)} style={{width:70,fontSize:12,padding:"4px 6px",borderRadius:6,border:`0.5px solid ${borderStrong}`,background:surf,color:text}} autoFocus/>
                    <button onClick={()=>{setCards(cs=>cs.map(x=>x.id===c.id?{...x,alertThreshold:Number(alertVal)}:x));setEditAlert(null);}} style={{fontSize:11,padding:"4px 8px",borderRadius:6,border:`0.5px solid ${accent}`,color:accent,background:"none",cursor:"pointer"}}>OK</button>
                  </div>
                ) : (
                  <button onClick={()=>{setEditAlert(c.id);setAlertVal(c.alertThreshold||0);}} style={{fontSize:12,fontWeight:500,color:nearAlert?danger:accent,background:"none",border:"none",cursor:"pointer"}}>{fmt(c.alertThreshold||0)}</button>
                )}
              </div>
              {nearAlert && <p style={{margin:"8px 0 0",fontSize:12,color:danger,fontWeight:500}}>{c.type==="credito"?`Solo te quedan ${fmt(avail)} disponibles`:`Saldo bajo: ${fmt(avail)}`}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Budget({budgets,gastosCat,setBudgets,cats,setCats,budgetAlerts,setBudgetAlerts,theme}){
  const text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, border=theme.border, borderStrong=theme.borderStrong, accent=theme.accent, accentBg=theme.accentBg, accentText=theme.accentText, danger=theme.danger, warning=theme.warning;
  const [editing,setEditing]=useState(null);
  const [val,setVal]=useState("");
  const [editingAlert,setEditingAlert]=useState(null);
  const [alertVal,setAlertVal]=useState("");
  const [showAddCat,setShowAddCat]=useState(false);
  const [newCat,setNewCat]=useState({label:"",icon:"⭐"});
  const EMOJIS=["⭐","🎮","✈️","🐾","💼","🎵","🏋️","📱","🌿","💡","🛒","🎁","🍕","☕","🏖️","🎨","💊","🚿"];
  return (
    <div style={{padding:"20px 16px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
        <h2 style={{margin:0,fontSize:20,fontWeight:500,color:text}}>Presupuesto</h2>
        <button onClick={()=>setShowAddCat(v=>!v)} style={{background:showAddCat?accentBg:"none",color:showAddCat?accentText:textSec,border:`0.5px solid ${showAddCat?accent:border}`,borderRadius:8,padding:"7px 12px",cursor:"pointer",fontSize:12,fontWeight:500}}>{showAddCat?"Cancelar":"+ Categoría"}</button>
      </div>
      <p style={{margin:"0 0 16px",fontSize:13,color:textMuted}}>Define límites y umbrales de alerta</p>
      {showAddCat && (
        <div style={{background:surf,borderRadius:12,border:`0.5px solid ${border}`,padding:"14px 16px",marginBottom:16}}>
          <p style={{margin:"0 0 10px",fontSize:13,fontWeight:500,color:text}}>Nueva categoría</p>
          <input value={newCat.label} onChange={e=>setNewCat(n=>({...n,label:e.target.value}))} placeholder="Nombre" style={{width:"100%",boxSizing:"border-box",padding:"8px 10px",borderRadius:8,border:`0.5px solid ${borderStrong}`,fontSize:13,background:surf1,color:text,marginBottom:10}}/>
          <p style={{margin:"0 0 8px",fontSize:12,color:textMuted}}>Elige un ícono</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12}}>{EMOJIS.map(e=><button key={e} onClick={()=>setNewCat(n=>({...n,icon:e}))} style={{width:36,height:36,fontSize:18,borderRadius:8,border:`0.5px solid ${newCat.icon===e?accent:border}`,background:newCat.icon===e?accentBg:"none",cursor:"pointer"}}>{e}</button>)}</div>
          <button onClick={()=>{if(!newCat.label.trim())return;const id=newCat.label.trim();const colors=["#2a78d6","#1baf7a","#eda100","#e34948","#4a3aa7","#e87ba4","#898781"];setCats(cs=>[...cs,{id,label:id,icon:newCat.icon,color:colors[cs.length%colors.length],fixed:false}]);setBudgets(b=>({...b,[id]:0}));setBudgetAlerts(a=>({...a,[id]:80}));setNewCat({label:"",icon:"⭐"});setShowAddCat(false);}} style={{width:"100%",padding:"10px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:500}}>Crear categoría</button>
        </div>
      )}
      {cats.map(cat=>{
        const spent=gastosCat[cat.id]||0;
        const bud=budgets[cat.id]||0;
        const threshold=budgetAlerts[cat.id]||80;
        const pct=bud>0?Math.min(spent/bud*100,100):0;
        const over=spent>bud&&bud>0;
        const nearWarn=!over&&pct>=threshold&&bud>0;
        return (
          <div key={cat.id} style={{background:surf,borderRadius:12,border:`0.5px solid ${over?danger:nearWarn?warning:border}`,padding:"14px 16px",marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <Icon name={cat.icon} size={16} color={text}/>
                <span style={{fontSize:14,fontWeight:500,color:text}}>{cat.label}</span>
                {!cat.fixed && <button onClick={()=>setCats(cs=>cs.filter(c=>c.id!==cat.id))} style={{marginLeft:4,fontSize:11,padding:"2px 7px",borderRadius:6,border:`0.5px solid ${border}`,background:"none",color:danger,cursor:"pointer"}}>✕</button>}
              </div>
              {editing===cat.id ? (
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <span style={{fontSize:12,color:textMuted}}>S/</span>
                  <input type="number" value={val} onChange={e=>setVal(e.target.value)} style={{width:80,fontSize:13,padding:"4px 8px",borderRadius:8,border:`0.5px solid ${borderStrong}`,background:surf1,color:text}} autoFocus/>
                  <button onClick={()=>{setBudgets(b=>({...b,[cat.id]:Number(val)}));setEditing(null);}} style={{fontSize:12,padding:"4px 10px",borderRadius:8,border:`0.5px solid ${accent}`,color:accentText,background:"none",cursor:"pointer"}}>OK</button>
                </div>
              ) : (
                <button onClick={()=>{setEditing(cat.id);setVal(bud);}} style={{fontSize:12,padding:"4px 10px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",color:textSec,cursor:"pointer"}}>{bud>0?fmt(bud):"Fijar"}</button>
              )}
            </div>
            {bud>0 && (
              <div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:textMuted,marginBottom:4}}><span style={{color:over?danger:nearWarn?warning:"inherit"}}>{fmt(spent)}</span><span>{fmt(bud)}</span></div>
                <div style={{height:6,borderRadius:4,background:surf1,marginBottom:10}}><div style={{height:6,borderRadius:4,background:over?danger:nearWarn?warning:cat.color,width:`${pct}%`,transition:"width .3s"}}/></div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:surf1,borderRadius:8,padding:"7px 10px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:5}}><Icon name="bell" size={13} color={textMuted}/><span style={{fontSize:11,color:textMuted}}>Alertar al</span></div>
                  {editingAlert===cat.id ? (
                    <div style={{display:"flex",gap:6,alignItems:"center"}}>
                      <input type="number" min="1" max="100" value={alertVal} onChange={e=>setAlertVal(e.target.value)} style={{width:56,fontSize:12,padding:"4px 6px",borderRadius:6,border:`0.5px solid ${borderStrong}`,background:surf1,color:text}} autoFocus/>
                      <span style={{fontSize:11,color:textMuted}}>%</span>
                      <button onClick={()=>{setBudgetAlerts(a=>({...a,[cat.id]:Math.min(100,Math.max(1,Number(alertVal)))}));setEditingAlert(null);}} style={{fontSize:11,padding:"4px 8px",borderRadius:6,border:`0.5px solid ${accent}`,color:accentText,background:"none",cursor:"pointer"}}>OK</button>
                    </div>
                  ) : (
                    <button onClick={()=>{setEditingAlert(cat.id);setAlertVal(threshold);}} style={{fontSize:12,fontWeight:500,color:accent,background:"none",border:"none",cursor:"pointer"}}>{threshold}%</button>
                  )}
                </div>
                {over && <p style={{margin:"8px 0 0",fontSize:11,color:danger}}>Excediste en {fmt(spent-bud)}</p>}
                {nearWarn && <p style={{margin:"8px 0 0",fontSize:11,color:warning}}>Cerca del límite ({pct.toFixed(0)}%)</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PagoRow({p,setPagos,theme,hideLastPaid,cats}){
  const text=theme.text, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, border=theme.border, borderStrong=theme.borderStrong, accent=theme.accent, accentBg=theme.accentBg, success=theme.success, danger=theme.danger, warning=theme.warning;
  const [editing,setEditing]=useState(false);
  const [ef,setEf]=useState({name:p.name,icon:p.icon,cat:p.cat||cats[cats.length-1]?.id,amount:p.amount||"",dueDate:p.dueDate,alertDays:p.alertDays,recurrente:p.recurrente||false,frecuencia:p.frecuencia||"mensual"});
  const PAGO_EMOJIS=["bolt","waterDrop","wifi","mobile","house","accountBalance","school","directionsCar","creditCard","healthAndSafety","tv","shoppingCart","sportsEsports","flight","work"];
  const inp={display:"block",width:"100%",boxSizing:"border-box",margin:"4px 0 10px",padding:"7px 10px",borderRadius:8,border:`0.5px solid ${borderStrong}`,fontSize:13,background:surf1,color:text};
  const cat=cats.find(c=>c.id===p.cat)||cats[cats.length-1];
  const days=diffDays(p.dueDate);
  const overdue=!p.pagado&&days<0;
  const near=!p.pagado&&days>=0&&days<=p.alertDays;
  const statusColor=p.pagado?success:overdue?danger:near?warning:textMuted;
  const statusText=p.pagado?"Pagado":overdue?`Venció hace ${Math.abs(days)} día${Math.abs(days)!==1?"s":""}`:days===0?"Vence hoy":`Vence en ${days} día${days!==1?"s":""}`;
  const borderColor=p.pagado?border:overdue?danger:near?warning:border;
  const FREQ_LABEL={semanal:"Semanal",mensual:"Mensual",anual:"Anual"};
  return (
    <div style={{background:surf,borderRadius:14,border:`0.5px solid ${borderColor}`,padding:"14px 16px",marginBottom:10}}>
      {editing ? (
        <div>
          <p style={{margin:"0 0 10px",fontSize:13,fontWeight:600,color:text}}>Editar pago</p>
          <label style={{fontSize:11,color:textMuted}}>Nombre</label>
          <input value={ef.name} onChange={e=>setEf(f=>({...f,name:e.target.value}))} style={inp}/>
          <label style={{fontSize:11,color:textMuted}}>Ícono</label>
          <div style={{display:"flex",flexWrap:"wrap",gap:6,margin:"6px 0 12px"}}>
            {PAGO_EMOJIS.map(e=><button key={e} onClick={()=>setEf(f=>({...f,icon:e}))} style={{width:36,height:36,borderRadius:8,border:`0.5px solid ${ef.icon===e?accent:border}`,background:ef.icon===e?accentBg:"none",color:text,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Icon name={e} size={18}/></button>)}
          </div>
          <label style={{fontSize:11,color:textMuted}}>Categoría</label>
          <select value={ef.cat} onChange={e=>setEf(f=>({...f,cat:e.target.value}))} style={{...inp,margin:"4px 0 10px"}}>{cats.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>
          <label style={{fontSize:11,color:textMuted}}>Monto (S/) — opcional</label>
          <input type="number" value={ef.amount} onChange={e=>setEf(f=>({...f,amount:e.target.value}))} placeholder="0.00" style={inp}/>
          <label style={{fontSize:11,color:textMuted}}>Fecha de vencimiento</label>
          <input type="date" value={ef.dueDate} onChange={e=>setEf(f=>({...f,dueDate:e.target.value}))} style={inp}/>
          <label style={{fontSize:11,color:textMuted}}>Avisar con cuántos días de anticipación</label>
          <div style={{display:"flex",alignItems:"center",gap:8,margin:"4px 0 14px"}}>
            <input type="number" min="1" max="30" value={ef.alertDays} onChange={e=>setEf(f=>({...f,alertDays:Number(e.target.value)}))} style={{...inp,margin:0,width:70}}/>
            <span style={{fontSize:12,color:textMuted}}>días antes</span>
          </div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:surf1,borderRadius:8,padding:"8px 10px",marginBottom:ef.recurrente?10:14}}>
            <span style={{fontSize:12,color:text}}>Pago recurrente</span>
            <button onClick={()=>setEf(f=>({...f,recurrente:!f.recurrente}))} style={{width:38,height:22,borderRadius:12,border:"none",background:ef.recurrente?accent:border,position:"relative",cursor:"pointer"}}>
              <span style={{position:"absolute",top:2,left:ef.recurrente?18:2,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left .15s"}}/>
            </button>
          </div>
          {ef.recurrente && (
            <div style={{display:"flex",gap:6,marginBottom:14}}>
              {["semanal","mensual","anual"].map(fr=>(
                <button key={fr} onClick={()=>setEf(f=>({...f,frecuencia:fr}))} style={{flex:1,padding:"7px",borderRadius:8,border:`0.5px solid ${ef.frecuencia===fr?accent:border}`,background:ef.frecuencia===fr?accentBg:"none",color:ef.frecuencia===fr?accent:textMuted,cursor:"pointer",fontSize:11,textTransform:"capitalize"}}>{fr}</button>
              ))}
            </div>
          )}
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setEditing(false)} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",color:textMuted,cursor:"pointer",fontSize:12}}>Cancelar</button>
            <button onClick={()=>{setPagos(ps=>ps.map(x=>x.id===p.id?{...x,name:ef.name,icon:ef.icon,cat:ef.cat,amount:Number(ef.amount)||0,dueDate:ef.dueDate,alertDays:ef.alertDays,recurrente:ef.recurrente,frecuencia:ef.frecuencia}:x));setEditing(false);}} style={{flex:1,padding:"8px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:500}}>Guardar</button>
            <button onClick={()=>setPagos(ps=>ps.filter(x=>x.id!==p.id))} style={{padding:"8px 12px",borderRadius:8,border:`0.5px solid ${danger}`,background:"none",color:danger,cursor:"pointer",fontSize:12}}><Icon name="trash" size={13}/></button>
          </div>
        </div>
      ) : (
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <Icon name={p.icon} size={22} color={text}/>
            <div>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <p style={{margin:0,fontSize:14,fontWeight:500,color:text}}>{p.name}</p>
                {p.recurrente && <span style={{fontSize:9,padding:"2px 6px",borderRadius:6,background:surf1,color:textMuted,fontWeight:500}}>↻ {FREQ_LABEL[p.frecuencia]||"Mensual"}</span>}
              </div>
              <p style={{margin:"1px 0 0",fontSize:11,color:textMuted}}>{cat.label}</p>
              <p style={{margin:"2px 0 0",fontSize:12,color:statusColor,fontWeight:500}}>{statusText}</p>
              <p style={{margin:"1px 0 0",fontSize:11,color:textMuted}}>{formatDateEs(p.dueDate)} · Avisar {p.alertDays} día{p.alertDays!==1?"s":""} antes</p>
              {p.recurrente && p.lastPaidDate && !hideLastPaid && <p style={{margin:"1px 0 0",fontSize:11,color:success}}>Última vez pagado: {formatDateEs(p.lastPaidDate)}</p>}
            </div>
          </div>
          <div style={{textAlign:"right",display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
            {p.amount>0 && <p style={{margin:0,fontSize:14,fontWeight:500,color:text}}>{fmt(p.amount)}</p>}
            <div style={{display:"flex",gap:6}}>
              {!p.pagado && <button onClick={()=>marcarPagado(p,setPagos)} style={{fontSize:11,padding:"4px 9px",borderRadius:6,border:`0.5px solid ${success}`,color:success,background:"none",cursor:"pointer"}}>✓ Pagar</button>}
              <button onClick={()=>setEditing(true)} style={{padding:"4px 9px",borderRadius:6,border:`0.5px solid ${border}`,color:text,background:"none",cursor:"pointer",display:"flex",alignItems:"center"}}><Icon name="edit" size={13}/></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProximoPagoRow({p,setPagos,theme,cats}){
  const text=theme.text, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, border=theme.border, borderStrong=theme.borderStrong, accent=theme.accent, accentBg=theme.accentBg, danger=theme.danger;
  const [editing,setEditing]=useState(false);
  const [ef,setEf]=useState({name:p.name,icon:p.icon,cat:p.cat||cats[cats.length-1]?.id,amount:p.amount||"",dueDate:p.dueDate,alertDays:p.alertDays,recurrente:p.recurrente||false,frecuencia:p.frecuencia||"mensual"});
  const PAGO_EMOJIS=["bolt","waterDrop","wifi","mobile","house","accountBalance","school","directionsCar","creditCard","healthAndSafety","tv","shoppingCart","sportsEsports","flight","work"];
  const inp={display:"block",width:"100%",boxSizing:"border-box",margin:"4px 0 10px",padding:"7px 10px",borderRadius:8,border:`0.5px solid ${borderStrong}`,fontSize:13,background:surf1,color:text};
  const cat=cats.find(c=>c.id===p.cat)||cats[cats.length-1];

  if(editing) return (
    <div style={{background:surf,borderRadius:14,border:`0.5px solid ${border}`,padding:"14px 16px",marginBottom:8}}>
      <p style={{margin:"0 0 10px",fontSize:13,fontWeight:600,color:text}}>Editar pago</p>
      <label style={{fontSize:11,color:textMuted}}>Nombre</label>
      <input value={ef.name} onChange={e=>setEf(f=>({...f,name:e.target.value}))} style={inp}/>
      <label style={{fontSize:11,color:textMuted}}>Ícono</label>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,margin:"6px 0 12px"}}>
        {PAGO_EMOJIS.map(e=><button key={e} onClick={()=>setEf(f=>({...f,icon:e}))} style={{width:36,height:36,borderRadius:8,border:`0.5px solid ${ef.icon===e?accent:border}`,background:ef.icon===e?accentBg:"none",color:text,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Icon name={e} size={18}/></button>)}
      </div>
      <label style={{fontSize:11,color:textMuted}}>Categoría</label>
      <select value={ef.cat} onChange={e=>setEf(f=>({...f,cat:e.target.value}))} style={{...inp,margin:"4px 0 10px"}}>{cats.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>
      <label style={{fontSize:11,color:textMuted}}>Monto (S/) — opcional</label>
      <input type="number" value={ef.amount} onChange={e=>setEf(f=>({...f,amount:e.target.value}))} placeholder="0.00" style={inp}/>
      <label style={{fontSize:11,color:textMuted}}>Fecha de vencimiento</label>
      <input type="date" value={ef.dueDate} onChange={e=>setEf(f=>({...f,dueDate:e.target.value}))} style={inp}/>
      <label style={{fontSize:11,color:textMuted}}>Avisar con cuántos días de anticipación</label>
      <div style={{display:"flex",alignItems:"center",gap:8,margin:"4px 0 14px"}}>
        <input type="number" min="1" max="30" value={ef.alertDays} onChange={e=>setEf(f=>({...f,alertDays:Number(e.target.value)}))} style={{...inp,margin:0,width:70}}/>
        <span style={{fontSize:12,color:textMuted}}>días antes</span>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:surf1,borderRadius:8,padding:"8px 10px",marginBottom:ef.recurrente?10:14}}>
        <span style={{fontSize:12,color:text}}>Pago recurrente</span>
        <button onClick={()=>setEf(f=>({...f,recurrente:!f.recurrente}))} style={{width:38,height:22,borderRadius:12,border:"none",background:ef.recurrente?accent:border,position:"relative",cursor:"pointer"}}>
          <span style={{position:"absolute",top:2,left:ef.recurrente?18:2,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left .15s"}}/>
        </button>
      </div>
      {ef.recurrente && (
        <div style={{display:"flex",gap:6,marginBottom:14}}>
          {["semanal","mensual","anual"].map(fr=>(
            <button key={fr} onClick={()=>setEf(f=>({...f,frecuencia:fr}))} style={{flex:1,padding:"7px",borderRadius:8,border:`0.5px solid ${ef.frecuencia===fr?accent:border}`,background:ef.frecuencia===fr?accentBg:"none",color:ef.frecuencia===fr?accent:textMuted,cursor:"pointer",fontSize:11,textTransform:"capitalize"}}>{fr}</button>
          ))}
        </div>
      )}
      <div style={{display:"flex",gap:8}}>
        <button onClick={()=>setEditing(false)} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",color:textMuted,cursor:"pointer",fontSize:12}}>Cancelar</button>
        <button onClick={()=>{setPagos(ps=>ps.map(x=>x.id===p.id?{...x,name:ef.name,icon:ef.icon,cat:ef.cat,amount:Number(ef.amount)||0,dueDate:ef.dueDate,alertDays:ef.alertDays,recurrente:ef.recurrente,frecuencia:ef.frecuencia}:x));setEditing(false);}} style={{flex:1,padding:"8px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:500}}>Guardar</button>
        <button onClick={()=>setPagos(ps=>ps.filter(x=>x.id!==p.id))} style={{padding:"8px 12px",borderRadius:8,border:`0.5px solid ${danger}`,background:"none",color:danger,cursor:"pointer",fontSize:12}}><Icon name="trash" size={13}/></button>
      </div>
    </div>
  );

  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:surf,borderRadius:12,border:`0.5px solid ${border}`,padding:"12px 14px",marginBottom:8}}>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <Icon name={p.icon} size={18} color={text}/>
        <div>
          <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{p.name}</p>
          <p style={{margin:0,fontSize:11,color:textMuted}}>{cat.label}</p>
        </div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <div style={{textAlign:"right"}}>
          {p.amount>0 && <p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{fmt(p.amount)}</p>}
          <p style={{margin:0,fontSize:11,color:textMuted}}>{formatDateEs(p.dueDate)}</p>
        </div>
        <button onClick={()=>setEditing(true)} style={{padding:"4px",border:"none",background:"none",cursor:"pointer",color:textMuted}}><Icon name="edit" size={14}/></button>
      </div>
    </div>
  );
}

function Pagos({pagos,setPagos,setModal,theme,cats}){
  const text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, border=theme.border, accent=theme.accent;
  const [filtro,setFiltro]=useState("pendientes");
  const pendientes=pagos.filter(p=>!p.pagado&&diffDays(p.dueDate)<=7).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate));
  const proximos=pagos.filter(p=>!p.pagado&&diffDays(p.dueDate)>7).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate));
  const pagados=pagos.filter(p=>p.pagado);
  const lista=filtro==="pendientes"?pendientes:filtro==="proximos"?proximos:pagados;
  return (
    <div style={{padding:"20px 16px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{margin:0,fontSize:20,fontWeight:500,color:text}}>Pagos</h2>
        <button onClick={()=>setModal({type:"addPago"})} style={{background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:13}}>+ Nuevo</button>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        <button onClick={()=>setFiltro("pendientes")} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${filtro==="pendientes"?accent:border}`,background:filtro==="pendientes"?theme.accentBg:"none",color:filtro==="pendientes"?theme.accentText:textSec,cursor:"pointer",fontSize:12,fontWeight:filtro==="pendientes"?500:400}}>Pendientes</button>
        <button onClick={()=>setFiltro("proximos")} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${filtro==="proximos"?accent:border}`,background:filtro==="proximos"?theme.accentBg:"none",color:filtro==="proximos"?theme.accentText:textSec,cursor:"pointer",fontSize:12,fontWeight:filtro==="proximos"?500:400}}>Próximos</button>
        <button onClick={()=>setFiltro("pagados")} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${filtro==="pagados"?accent:border}`,background:filtro==="pagados"?theme.accentBg:"none",color:filtro==="pagados"?theme.accentText:textSec,cursor:"pointer",fontSize:12,fontWeight:filtro==="pagados"?500:400}}>Pagados</button>
      </div>
      {lista.length===0 && (
        <div style={{textAlign:"center",padding:"48px 0",color:textMuted}}>
          <p style={{fontSize:32,margin:"0 0 10px"}}>📅</p>
          <p style={{margin:0,fontSize:14}}>{filtro==="pendientes"?"No tienes pagos próximos a vencer":filtro==="proximos"?"No tienes pagos a futuro":"Aún no has marcado pagos"}</p>
        </div>
      )}
      {filtro==="proximos"
        ? lista.map(p=><ProximoPagoRow key={p.id} p={p} setPagos={setPagos} theme={theme} cats={cats}/>)
        : lista.map(p=><PagoRow key={p.id} p={p} setPagos={setPagos} theme={theme} hideLastPaid={filtro==="pendientes"} cats={cats}/>)
      }
    </div>
  );
}

function Metas({metas,setMetas,setModal,theme}){
  const text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, border=theme.border, accent=theme.accent, success=theme.success, danger=theme.danger;
  return (
    <div style={{padding:"20px 16px 0"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <h2 style={{margin:0,fontSize:20,fontWeight:500,color:text}}>Metas de ahorro</h2>
        <button onClick={()=>setModal({type:"addMeta"})} style={{background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:13}}>+ Nueva</button>
      </div>
      {metas.length===0 && <div style={{textAlign:"center",padding:"48px 0",color:textMuted}}><p style={{fontSize:32,margin:"0 0 10px"}}>⭐</p><p style={{margin:0,fontSize:14}}>Aún no tienes metas</p></div>}
      {metas.map(m=>{
        const pct=Math.min(m.saved/m.goal*100,100);
        const done=pct>=100;
        const near=pct>=90&&!done;
        return (
          <div key={m.id} style={{background:surf,borderRadius:16,border:`0.5px solid ${done?success:near?"#eda100":border}`,padding:"18px 20px",marginBottom:14}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:28}}>{m.icon}</span>
                <div><p style={{margin:0,fontSize:15,fontWeight:500,color:text}}>{m.name}</p><p style={{margin:0,fontSize:11,color:textMuted}}>Meta: {m.deadline}</p></div>
              </div>
              <button onClick={()=>setMetas(ms=>ms.filter(x=>x.id!==m.id))} style={{fontSize:12,padding:"4px 8px",borderRadius:6,border:`0.5px solid ${border}`,background:"none",color:danger,cursor:"pointer"}}>✕</button>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:6}}><span style={{color:textSec}}>{fmt(m.saved)} ahorrado</span><span style={{color:textMuted}}>de {fmt(m.goal)}</span></div>
            <div style={{height:10,borderRadius:6,background:surf1,marginBottom:8}}><div style={{height:10,borderRadius:6,background:done?success:near?"#eda100":m.color,width:`${pct}%`,transition:"width .4s"}}/></div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:12,fontWeight:600,color:done?success:near?"#eda100":textMuted}}>{pct.toFixed(0)}% {done?"¡Completada!":near?"¡Casi llegas!":""}</span>
              {!done && <button onClick={()=>setModal({type:"abonarMeta",meta:m})} style={{fontSize:12,padding:"6px 12px",borderRadius:8,border:`0.5px solid ${accent}`,color:accent,background:"none",cursor:"pointer",fontWeight:500}}>+ Abonar</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Modal({modal,setModal,cards,setCards,txs,setTxs,cats,metas,setMetas,pagos,setPagos,theme,userName,setUserName}){
  const text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, surf=theme.surf, surf1=theme.surf1, border=theme.border, borderStrong=theme.borderStrong, accent=theme.accent, accentBg=theme.accentBg, accentText=theme.accentText, danger=theme.danger;
  const [form,setForm]=useState({date:today(),desc:"",amount:"",cat:cats[0]?.id||"Comida",cardId:null,type:"debito",isIncome:modal.isIncome||false,icon:"🎯",goal:"",saved:"",deadline:today(),color:"#2a78d6",pagoIcon:"bolt",alertDays:3,dueDate:today(),recurrente:false,frecuencia:"mensual"});
  const [localName,setLocalName]=useState(userName);
  const [ef,setEf]=useState({name:"",balance:0,limit:"",cutDay:""});
  useEffect(()=>{if(modal.type==="editCard"&&modal.card)setEf({name:modal.card.name,balance:modal.card.balance,limit:modal.card.limit||"",cutDay:modal.card.cutDay||""});},[modal]);
  const close=()=>setModal(null);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const overlay={position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:100,display:"flex",alignItems:"flex-end",justifyContent:"center"};
  const sheet={background:surf,borderRadius:"16px 16px 0 0",padding:"24px 20px",width:"100%",maxWidth:390,boxSizing:"border-box",maxHeight:"85vh",overflowY:"auto"};
  const inp={display:"block",width:"100%",boxSizing:"border-box",margin:"6px 0 12px",padding:"8px 10px",borderRadius:8,border:`0.5px solid ${borderStrong}`,fontSize:14,background:surf1,color:text};
  const sel={display:"block",width:"100%",marginTop:6,padding:"8px 10px",borderRadius:8,border:`0.5px solid ${borderStrong}`,fontSize:13,background:surf1,color:text};
  const META_EMOJIS=["🎯","✈️","🏠","🚗","💻","🎓","💍","🏖️","🛡️","💪","🎸","📷"];
  const PAGO_EMOJIS=["bolt","waterDrop","wifi","mobile","house","accountBalance","school","directionsCar","creditCard","healthAndSafety","tv","shoppingCart","sportsEsports","flight","work"];
  const COLORS=["#2a78d6","#1baf7a","#eda100","#e34948","#4a3aa7","#e87ba4"];

  if(modal.type==="editHeader") return (
    <div style={overlay}><div style={sheet}>
      <h3 style={{margin:"0 0 6px",fontWeight:500,color:text}}>Editar nombre</h3>
      <p style={{margin:"0 0 20px",fontSize:13,color:textMuted}}>Personaliza el nombre que aparece en el encabezado</p>
      <label style={{fontSize:12,color:textMuted}}>Tu nombre</label>
      <input value={localName} onChange={e=>setLocalName(e.target.value)} style={inp} placeholder="Tu nombre completo"/>
      <div style={{display:"flex",gap:10,marginTop:4}}>
        <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
        <button onClick={()=>{setUserName(localName);close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Guardar</button>
      </div>
    </div></div>
  );

  if(modal.type==="addTx") return (
    <div style={overlay}><div style={sheet}>
      <h3 style={{margin:"0 0 20px",fontWeight:500,color:text}}>Nuevo movimiento</h3>
      <label style={{fontSize:12,color:textMuted}}>Tipo</label>
      <div style={{display:"flex",gap:8,margin:"6px 0 14px"}}>
        {["Gasto","Ingreso"].map(t=><button key={t} onClick={()=>set("isIncome",t==="Ingreso")} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${form.isIncome===(t==="Ingreso")?accent:border}`,background:form.isIncome===(t==="Ingreso")?accentBg:"none",color:form.isIncome===(t==="Ingreso")?accentText:textSec,cursor:"pointer",fontSize:13}}>{t}</button>)}
      </div>
      <label style={{fontSize:12,color:textMuted}}>Descripción</label>
      <input value={form.desc} onChange={e=>set("desc",e.target.value)} placeholder="Ej. Almuerzo" style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Monto (S/)</label>
      <input type="number" value={form.amount} onChange={e=>set("amount",e.target.value)} placeholder="0.00" style={inp}/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
        <div><label style={{fontSize:12,color:textMuted}}>Categoría</label><select value={form.cat} onChange={e=>set("cat",e.target.value)} style={sel}>{cats.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
        <div><label style={{fontSize:12,color:textMuted}}>Tarjeta</label><select value={form.cardId||""} onChange={e=>set("cardId",e.target.value?Number(e.target.value):null)} style={sel}><option value="">Sin tarjeta</option>{cards.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      </div>
      <label style={{fontSize:12,color:textMuted}}>Fecha</label>
      <input type="date" value={form.date} onChange={e=>set("date",e.target.value)} style={inp}/>
      <div style={{display:"flex",gap:10,marginTop:4}}>
        <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
        <button onClick={()=>{if(!form.desc||!form.amount)return;const amt=form.isIncome?Math.abs(Number(form.amount)):-Math.abs(Number(form.amount));setTxs(t=>[...t,{id:Date.now(),date:form.date,desc:form.desc,amount:amt,cat:form.cat,cardId:form.cardId}]);close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Guardar</button>
      </div>
    </div></div>
  );

  if(modal.type==="addCard") return (
    <div style={overlay}><div style={sheet}>
      <h3 style={{margin:"0 0 20px",fontWeight:500,color:text}}>Nueva tarjeta</h3>
      <label style={{fontSize:12,color:textMuted}}>Nombre</label>
      <input value={form.desc} onChange={e=>set("desc",e.target.value)} placeholder="Ej. BCP Mastercard" style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Tipo</label>
      <div style={{display:"flex",gap:8,margin:"6px 0 14px"}}>
        {["debito","credito"].map(t=><button key={t} onClick={()=>set("type",t)} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${form.type===t?accent:border}`,background:form.type===t?accentBg:"none",color:form.type===t?accentText:textSec,cursor:"pointer",fontSize:13,textTransform:"capitalize"}}>{t}</button>)}
      </div>
      <label style={{fontSize:12,color:textMuted}}>{form.type==="credito"?"Límite de crédito (S/)":"Saldo inicial (S/)"}</label>
      <input type="number" value={form.amount} onChange={e=>set("amount",e.target.value)} placeholder="0.00" style={inp}/>
      <div style={{display:"flex",gap:10,marginTop:4}}>
        <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
        <button onClick={()=>{if(!form.desc||!form.amount)return;const colors=["#2a78d6","#1baf7a","#eda100","#e34948","#4a3aa7"];setCards(cs=>[...cs,{id:Date.now(),name:form.desc,type:form.type,limit:form.type==="credito"?Number(form.amount):null,balance:Number(form.amount),cutDay:form.type==="credito"?15:null,color:colors[cs.length%colors.length],alertThreshold:0}]);close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Guardar</button>
      </div>
    </div></div>
  );

  if(modal.type==="editCard"){
    const c=modal.card;
    return (
      <div style={overlay}><div style={sheet}>
        <h3 style={{margin:"0 0 20px",fontWeight:500,color:text}}>Editar tarjeta</h3>
        <label style={{fontSize:12,color:textMuted}}>Nombre</label>
        <input value={ef.name} onChange={e=>setEf(f=>({...f,name:e.target.value}))} style={inp}/>
        <label style={{fontSize:12,color:textMuted}}>{c.type==="credito"?"Límite de crédito (S/)":"Saldo (S/)"}</label>
        <input type="number" value={ef.balance} onChange={e=>setEf(f=>({...f,balance:e.target.value}))} style={inp}/>
        {c.type==="credito" && <>
          <label style={{fontSize:12,color:textMuted}}>Límite (S/)</label>
          <input type="number" value={ef.limit} onChange={e=>setEf(f=>({...f,limit:e.target.value}))} style={inp}/>
          <label style={{fontSize:12,color:textMuted}}>Día de corte</label>
          <input type="number" min="1" max="31" value={ef.cutDay} onChange={e=>setEf(f=>({...f,cutDay:e.target.value}))} style={inp}/>
        </>}
        <div style={{display:"flex",gap:10}}>
          <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
          <button onClick={()=>{setCards(cs=>cs.map(x=>x.id===c.id?{...x,name:ef.name,balance:Number(ef.balance),limit:c.type==="credito"?Number(ef.limit):null,cutDay:ef.cutDay?Number(ef.cutDay):null}:x));close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Guardar</button>
          <button onClick={()=>{setCards(cs=>cs.filter(x=>x.id!==c.id));close();}} style={{padding:"12px",borderRadius:8,border:`0.5px solid ${danger}`,background:"none",cursor:"pointer",color:danger}}><Icon name="trash" size={16}/></button>
        </div>
      </div></div>
    );
  }

  if(modal.type==="addPago") return (
    <div style={overlay}><div style={sheet}>
      <h3 style={{margin:"0 0 20px",fontWeight:500,color:text}}>Nuevo pago</h3>
      <label style={{fontSize:12,color:textMuted}}>Nombre del pago</label>
      <input value={form.desc} onChange={e=>set("desc",e.target.value)} placeholder="Ej. Luz, Netflix, Alquiler..." style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Ícono</label>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,margin:"6px 0 14px"}}>{PAGO_EMOJIS.map(e=><button key={e} onClick={()=>set("pagoIcon",e)} style={{width:38,height:38,borderRadius:8,border:`0.5px solid ${form.pagoIcon===e?accent:border}`,background:form.pagoIcon===e?accentBg:"none",color:text,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Icon name={e} size={20}/></button>)}</div>
      <label style={{fontSize:12,color:textMuted}}>Categoría</label>
      <select value={form.cat} onChange={e=>set("cat",e.target.value)} style={{...sel,marginBottom:14}}>{cats.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>
      <label style={{fontSize:12,color:textMuted}}>Monto (S/) — opcional</label>
      <input type="number" value={form.amount} onChange={e=>set("amount",e.target.value)} placeholder="0.00" style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Fecha de vencimiento</label>
      <input type="date" value={form.dueDate} onChange={e=>set("dueDate",e.target.value)} style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Avisarme con cuántos días de anticipación</label>
      <div style={{display:"flex",alignItems:"center",gap:10,margin:"6px 0 16px"}}>
        <input type="number" min="1" max="30" value={form.alertDays} onChange={e=>set("alertDays",Number(e.target.value))} style={{...inp,margin:0,width:80}}/>
        <span style={{fontSize:13,color:textMuted}}>días antes</span>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:surf1,borderRadius:8,padding:"10px 12px",marginBottom:form.recurrente?10:20}}>
        <span style={{fontSize:13,color:text}}>Pago recurrente</span>
        <button onClick={()=>set("recurrente",!form.recurrente)} style={{width:40,height:23,borderRadius:12,border:"none",background:form.recurrente?accent:border,position:"relative",cursor:"pointer"}}>
          <span style={{position:"absolute",top:2,left:form.recurrente?19:2,width:19,height:19,borderRadius:"50%",background:"#fff",transition:"left .15s"}}/>
        </button>
      </div>
      {form.recurrente && (
        <div style={{display:"flex",gap:8,marginBottom:20}}>
          {["semanal","mensual","anual"].map(fr=>(
            <button key={fr} onClick={()=>set("frecuencia",fr)} style={{flex:1,padding:"8px",borderRadius:8,border:`0.5px solid ${form.frecuencia===fr?accent:border}`,background:form.frecuencia===fr?accentBg:"none",color:form.frecuencia===fr?accentText:textSec,cursor:"pointer",fontSize:12,textTransform:"capitalize"}}>{fr}</button>
          ))}
        </div>
      )}
      <div style={{display:"flex",gap:10}}>
        <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
        <button onClick={()=>{if(!form.desc||!form.dueDate)return;setPagos(ps=>[...ps,{id:Date.now(),name:form.desc,icon:form.pagoIcon,cat:form.cat,amount:Number(form.amount)||0,dueDate:form.dueDate,alertDays:form.alertDays||3,pagado:false,recurrente:form.recurrente,frecuencia:form.frecuencia}]);close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Guardar</button>
      </div>
    </div></div>
  );

  if(modal.type==="addMeta") return (
    <div style={overlay}><div style={sheet}>
      <h3 style={{margin:"0 0 20px",fontWeight:500,color:text}}>Nueva meta de ahorro</h3>
      <label style={{fontSize:12,color:textMuted}}>Nombre</label>
      <input value={form.desc} onChange={e=>set("desc",e.target.value)} placeholder="Ej. Viaje a Europa" style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Ícono</label>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,margin:"6px 0 14px"}}>{META_EMOJIS.map(e=><button key={e} onClick={()=>set("icon",e)} style={{width:38,height:38,fontSize:20,borderRadius:8,border:`0.5px solid ${form.icon===e?accent:border}`,background:form.icon===e?accentBg:"none",cursor:"pointer"}}>{e}</button>)}</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
        <div><label style={{fontSize:12,color:textMuted}}>Monto objetivo (S/)</label><input type="number" value={form.goal} onChange={e=>set("goal",e.target.value)} placeholder="0.00" style={{...inp,margin:"6px 0 0"}}/></div>
        <div><label style={{fontSize:12,color:textMuted}}>Ya ahorrado (S/)</label><input type="number" value={form.saved} onChange={e=>set("saved",e.target.value)} placeholder="0.00" style={{...inp,margin:"6px 0 0"}}/></div>
      </div>
      <label style={{fontSize:12,color:textMuted}}>Fecha límite</label>
      <input type="date" value={form.deadline} onChange={e=>set("deadline",e.target.value)} style={inp}/>
      <label style={{fontSize:12,color:textMuted}}>Color</label>
      <div style={{display:"flex",gap:8,margin:"6px 0 16px"}}>{COLORS.map(c=><button key={c} onClick={()=>set("color",c)} style={{width:28,height:28,borderRadius:"50%",background:c,border:form.color===c?`3px solid ${text}`:"3px solid transparent",cursor:"pointer"}}/>)}</div>
      <div style={{display:"flex",gap:10}}>
        <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
        <button onClick={()=>{if(!form.desc||!form.goal)return;setMetas(ms=>[...ms,{id:Date.now(),name:form.desc,icon:form.icon,goal:Number(form.goal),saved:Number(form.saved)||0,deadline:form.deadline,color:form.color}]);close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Crear meta</button>
      </div>
    </div></div>
  );

  if(modal.type==="abonarMeta"){
    const m=modal.meta;
    return (
      <div style={overlay}><div style={sheet}>
        <h3 style={{margin:"0 0 6px",fontWeight:500,color:text}}>{m.icon} {m.name}</h3>
        <p style={{margin:"0 0 20px",fontSize:13,color:textMuted}}>Ahorrado: {fmt(m.saved)} de {fmt(m.goal)}</p>
        <label style={{fontSize:12,color:textMuted}}>Monto a abonar (S/)</label>
        <input type="number" value={form.amount} onChange={e=>set("amount",e.target.value)} placeholder="0.00" style={inp} autoFocus/>
        <div style={{display:"flex",gap:10,marginTop:4}}>
          <button onClick={close} style={{flex:1,padding:"12px",borderRadius:8,border:`0.5px solid ${border}`,background:"none",cursor:"pointer",color:textSec}}>Cancelar</button>
          <button onClick={()=>{if(!form.amount)return;setMetas(ms=>ms.map(x=>x.id===m.id?{...x,saved:Math.min(x.saved+Number(form.amount),x.goal)}:x));close();}} style={{flex:1,padding:"12px",borderRadius:8,border:"none",background:accent,color:"#fff",cursor:"pointer",fontWeight:500}}>Abonar</button>
        </div>
      </div></div>
    );
  }
  return null;
}
