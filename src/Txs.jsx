import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { Icon, DatePicker, fmt, today, monthOf, curMonth, FONT_DISPLAY } from "./shared.jsx";

export default function Txs({txs,setTxs,cards,setModal,cats,theme}){
  const text=theme.text, textSec=theme.textSec, textMuted=theme.textMuted, border=theme.border, accent=theme.accent, accentBg=theme.accentBg, accentText=theme.accentText, success=theme.success, danger=theme.danger;
  const [filter,setFilter]=useState("Todos");
  const [editingId,setEditingId]=useState(null);
  const [editForm,setEditForm]=useState({});
  const filtered=filter==="Todos"?[...txs].reverse():[...txs].filter(t=>t.cat===filter).reverse();

  const startEdit=(t)=>{
    setEditingId(t.id);
    setEditForm({desc:t.desc,amount:String(Math.abs(t.amount)),isIncome:t.amount>0,cat:t.cat,date:t.date,cardId:t.cardId||"",budgetType:t.budgetType||"",recurrence:t.recurrence||"unico"});
  };
  const saveEdit=()=>{
    const amt=editForm.isIncome?Math.abs(Number(editForm.amount)):-Math.abs(Number(editForm.amount));
    setTxs(ts=>ts.map(t=>t.id===editingId?{...t,desc:editForm.desc,amount:amt,cat:editForm.cat,date:editForm.date,cardId:editForm.cardId||null,budgetType:editForm.isIncome?null:editForm.budgetType,recurrence:editForm.isIncome?editForm.recurrence:null,fijo:editForm.isIncome&&editForm.recurrence!=="unico"}:t));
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

  const getBarColors=(arr)=>{
    const vals=arr.map(d=>d.gasto);
    const mx=Math.max(...vals);
    const mn=Math.min(...vals);
    const rng=mx-mn;
    if(rng===0)return vals.map(()=>"#1baf7a");
    return vals.map(v=>{
      const ratio=(v-mn)/rng;
      if(ratio<0.33)return "#1baf7a";
      if(ratio<0.66)return "#d97706";
      return "#e34948";
    });
  };

  const hoy=new Date(today()+"T00:00:00");
  const dow=hoy.getDay();
  const lunOff=dow===0?-6:1-dow;
  const lun=new Date(hoy);
  lun.setDate(hoy.getDate()+lunOff);
  const DIAS=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
  const weekBarData=DIAS.map((d,i)=>{
    const dia=new Date(lun);
    dia.setDate(lun.getDate()+i);
    const ds=`${dia.getFullYear()}-${String(dia.getMonth()+1).padStart(2,"0")}-${String(dia.getDate()).padStart(2,"0")}`;
    const total=Math.abs(txs.filter(t=>t.date===ds&&t.amount<0).reduce((a,t)=>a+t.amount,0));
    return {dia:d,gasto:total};
  });
  const hasWeekBarData=weekBarData.some(b=>b.gasto>0);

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
        <h2 style={{margin:0,fontSize:22,fontWeight:700,color:text,fontFamily:FONT_DISPLAY,letterSpacing:"-0.02em"}}>Movimientos</h2>
        <button onClick={()=>setModal({type:"addTx"})} style={{background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:13}}>+ Nuevo</button>
      </div>

      {pieData.length>0 && (
        <div style={{background:theme.surf,borderRadius:16,border:`0.5px solid ${border}`,padding:"16px",marginBottom:18}}>
          <p style={{margin:"0 0 4px",fontSize:15,fontWeight:600,color:text,letterSpacing:"0.02em"}}>Distribución de gastos</p>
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
        <div style={{textAlign:"center",padding:"40px 0",color:textMuted}}><Icon name="list" size={22}/><p style={{margin:"6px 0 0",fontSize:13}}>No hay movimientos</p></div>
      )}
      {filtered.map(t=>{
        const cat=cats.find(c=>c.id===t.cat)||{icon:"📌",label:t.cat};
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
                <DatePicker value={editForm.date} onChange={v=>setEditForm(f=>({...f,date:v}))} theme={theme} style={{marginBottom:8}}/>
                {!editForm.isIncome && (
                  <div style={{display:"flex",gap:6,marginBottom:8}}>
                     {[{id:"fijos",label:"Fijo",icon:"🏠"},{id:"gustos",label:"Gusto",icon:"🎵"},{id:"ahorro",label:"Ahorro",icon:"🛡️"},{id:"inversiones",label:"Inv.",icon:"🏦"}].map(t=>
                      <button key={t.id} onClick={()=>setEditForm(f=>({...f,budgetType:t.id}))} style={{flex:1,padding:"5px 2px",borderRadius:6,border:`0.5px solid ${editForm.budgetType===t.id?accent:border}`,background:editForm.budgetType===t.id?accentBg:"none",color:editForm.budgetType===t.id?accentText:textSec,cursor:"pointer",fontSize:10,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                        <Icon name={t.icon} size={10}/>
                        <span>{t.label}</span>
                      </button>
                    )}
                  </div>
                )}
                {editForm.isIncome && (
                  <div style={{display:"flex",gap:6,marginBottom:8}}>
                    {["mensual","quincenal","unico"].map(f=>
                      <button key={f} onClick={()=>setEditForm(s=>({...s,recurrence:f}))} style={{flex:1,padding:"5px 2px",borderRadius:6,border:`0.5px solid ${editForm.recurrence===f?accent:border}`,background:editForm.recurrence===f?accentBg:"none",color:editForm.recurrence===f?accentText:textSec,cursor:"pointer",fontSize:10}}>{f==="mensual"?"Mensual":f==="quincenal"?"Quincenal":"Único"}</button>
                    )}
                  </div>
                )}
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
                  <div><p style={{margin:0,fontSize:13,fontWeight:500,color:text}}>{t.desc}</p><p style={{margin:0,fontSize:11,color:textMuted}}>{cat.label}{card?` · ${card.name}`:""}{t.budgetType?` · ${["fijos","gustos","ahorro","inversiones"].includes(t.budgetType)?{fijos:"Fijo",gustos:"Gusto",ahorro:"Ahorro",inversiones:"Inversión"}[t.budgetType]:""}`:""}{t.recurrence&&t.recurrence!=="unico"?` · ${t.recurrence==="mensual"?"Mensual":"Quincenal"}`:""}</p></div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{textAlign:"right"}}>
                    <p style={{margin:0,fontWeight:500,fontSize:14,color:t.amount>0?success:danger}}>{t.amount>0?"+":""}{fmt(t.amount)}</p>
                    <p style={{margin:0,fontSize:11,color:textMuted}}>{t.date}</p>
                  </div>
                  <button onClick={()=>startEdit(t)} style={{padding:"4px",border:"none",background:"none",cursor:"pointer",color:textMuted}}><Icon name="edit" size={14}/></button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {hasWeekBarData && (
        <div style={{background:theme.surf,borderRadius:16,border:`0.5px solid ${border}`,padding:"16px",marginTop:8,marginBottom:10}}>
          <p style={{margin:"0 0 4px",fontSize:15,fontWeight:600,color:text,letterSpacing:"0.02em"}}>Gastos de la semana</p>
          <p style={{margin:"0 0 10px",fontSize:11,color:textMuted}}>{lun.getDate()} de {MESES[lun.getMonth()]} al {new Date(lun.getTime()+6*864e5).getDate()} de {MESES[new Date(lun.getTime()+6*864e5).getMonth()]}</p>
          <div style={{width:"100%",height:180}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekBarData} margin={{top:4,right:4,left:-20,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={border} vertical={false}/>
                <XAxis dataKey="dia" tick={{fontSize:10,fill:textMuted}} axisLine={{stroke:border}} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:textMuted}} axisLine={false} tickLine={false} width={50} tickFormatter={(v)=>v>=1000?`${(v/1000).toFixed(0)}k`:v}/>
                <Tooltip content={<CustomBarTooltip/>} cursor={{fill:theme.surf1}}/>
                <Bar dataKey="gasto" radius={[6,6,0,0]} maxBarSize={26}>
                  {getBarColors(weekBarData).map((c,i)=><Cell key={i} fill={c}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {hasBarData && (
        <div style={{background:theme.surf,borderRadius:16,border:`0.5px solid ${border}`,padding:"16px",marginTop:8,marginBottom:10}}>
          <p style={{margin:"0 0 4px",fontSize:15,fontWeight:600,color:text,letterSpacing:"0.02em"}}>Gastos por mes</p>
          <p style={{margin:"0 0 10px",fontSize:11,color:textMuted}}>Año {year}</p>
          <div style={{width:"100%",height:180}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{top:4,right:4,left:-20,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={border} vertical={false}/>
                <XAxis dataKey="mes" tick={{fontSize:10,fill:textMuted}} axisLine={{stroke:border}} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:textMuted}} axisLine={false} tickLine={false} width={50} tickFormatter={(v)=>v>=1000?`${(v/1000).toFixed(0)}k`:v}/>
                <Tooltip content={<CustomBarTooltip/>} cursor={{fill:theme.surf1}}/>
                <Bar dataKey="gasto" radius={[6,6,0,0]} maxBarSize={26}>
                  {getBarColors(barData).map((c,i)=><Cell key={i} fill={c}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
