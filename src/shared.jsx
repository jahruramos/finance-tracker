import { useState } from "react";

export const fmt = (n) => {const num=Number(n);return isNaN(num)?"S/ 0.00":`S/ ${num.toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2})}`};
export const today = () => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
export const monthOf = (d) => d.slice(0,7);
export const curMonth = () => today().slice(0,7);
export const FONT_DISPLAY = '"Chivo", system-ui, sans-serif';
export const FONT_BODY = '"PP Neue Montreal", system-ui, sans-serif';

export function Icon({name,size,color,strokeWidth}){
  const sz=size||18;
  const col=color||"currentColor";
  const sw=strokeWidth||1.8;
  const p={width:sz,height:sz,viewBox:"0 0 24 24",fill:"none",stroke:col,strokeWidth:sw,strokeLinecap:"round",strokeLinejoin:"round"};
  if(name==="home") return <svg {...p}><path d="M3 11l9-8 9 8M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"/></svg>;
  if(name==="list") return <svg {...p}><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.2" fill={col} stroke="none"/><circle cx="3.5" cy="12" r="1.2" fill={col} stroke="none"/><circle cx="3.5" cy="18" r="1.2" fill={col} stroke="none"/></svg>;
  if(name==="card") return <svg {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 9.5h19"/></svg>;
  if(name==="target") return <svg {...p}><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8"/></svg>;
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
  if(name==="restaurant") return <svg {...p}><path d="M7 2v8a3 3 0 0 0 6 0V2M7 10v10"/><path d="M17 2v16a2 2 0 0 0 4 0V2"/></svg>;
  if(name==="directionsCar") return <svg {...p}><path d="M3 12a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/><circle cx="7" cy="17" r="1.5"/><circle cx="17" cy="17" r="1.5"/></svg>;
  if(name==="movieCat") return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 8v8l6-4z"/></svg>;
  if(name==="healthAndSafety") return <svg {...p}><path d="M12 2L4 5v6a8 8 0 0 0 16 0V5l-8-3z"/><path d="M9 12h6M12 9v6"/></svg>;
  if(name==="checkroom") return <svg {...p}><path d="M12 6a2 2 0 1 1 2 2c-2 1-4 2-6 4h12"/><path d="M6 16l14-2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1l2-1z"/></svg>;
  if(name==="house") return <svg {...p}><path d="M3 10l9-8 9 8M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9M9 20v-6h6v6"/></svg>;
  if(name==="school") return <svg {...p}><path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5a6 6 0 0 0 12 0v-5"/></svg>;
  if(name==="category") return <svg {...p}><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>;
  if(name==="bolt") return <svg {...p}><path d="M13 2L4 13h7l-2 9 10-12h-7l2-8z"/></svg>;
  if(name==="waterDrop") return <svg {...p}><path d="M12 20a6 6 0 0 0 6-6c0-3.5-6-10-6-10s-6 6.5-6 10a6 6 0 0 0 6 6z"/></svg>;
  if(name==="wifi") return <svg {...p}><path d="M5 12a9 9 0 0 1 14 0M9 15.5a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19" r="1.2" fill={col} stroke="none"/></svg>;
  if(name==="mobile") return <svg {...p}><rect x="7" y="2" width="10" height="20" rx="2.5"/><circle cx="12" cy="18" r="1.1" fill={col} stroke="none"/></svg>;
  if(name==="accountBalance") return <svg {...p}><path d="M4 20h16M3 10l9-7 9 7"/><path d="M7 13v4M12 13v4M17 13v4"/></svg>;
  if(name==="creditCard") return <svg {...p}><rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M2 10h20"/></svg>;
  if(name==="tv") return <svg {...p}><rect x="3" y="5" width="18" height="13" rx="2.5"/><path d="M8 5l-4-3M16 5l4-3"/></svg>;
  if(name==="shoppingCart") return <svg {...p}><circle cx="8" cy="19" r="2"/><circle cx="17" cy="19" r="2"/><path d="M1 2h3l2 12h13l2-8H6"/></svg>;
  if(name==="sportsEsports") return <svg {...p}><rect x="2" y="8" width="20" height="10" rx="4"/><path d="M8 12v4M6 14h4"/><circle cx="16" cy="12" r="1.2" fill={col} stroke="none"/><circle cx="18" cy="14" r="1.2" fill={col} stroke="none"/></svg>;
  if(name==="flight") return <svg {...p}><path d="M12 20V8l-8 4v-3l8-5 8 5v3l-8-4v12"/></svg>;
  if(name==="work") return <svg {...p}><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg>;
  if(name==="music") return <svg {...p}><path d="M9 19V5l10-2v14"/><circle cx="7" cy="19" r="3"/><circle cx="17" cy="17" r="3"/></svg>;
  if(name==="fitness") return <svg {...p}><rect x="4" y="9" width="3" height="6" rx="1"/><rect x="17" y="9" width="3" height="6" rx="1"/><path d="M7 12h10"/></svg>;
  if(name==="gift") return <svg {...p}><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18M12 9v11"/><path d="M12 9c-3 0-4-2-2-4s4 3 2 4z"/><path d="M12 9c3 0 4-2 2-4s-4 3-2 4z"/></svg>;
  if(name==="coffee") return <svg {...p}><path d="M5 4v10a5 5 0 0 0 10 0V4H5z"/><path d="M15 8h2a3 3 0 0 1 0 6h-2"/><path d="M3 20h14"/></svg>;
  if(name==="palette") return <svg {...p}><circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.3" fill={col} stroke="none"/><circle cx="16" cy="10" r="1.3" fill={col} stroke="none"/><circle cx="12" cy="7" r="1.3" fill={col} stroke="none"/><circle cx="12" cy="16" r="1.3" fill={col} stroke="none"/></svg>;
  if(name==="leaf") return <svg {...p}><path d="M19 4c-6 0-13 3-15 9 2-1 5-2 8-1-2 3-4 7-5 10 3-2 7-4 10-5 1.5 1.5 3.5 1.5 5 0V4z"/></svg>;
  if(name==="lightbulb") return <svg {...p}><path d="M9 16v1a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1a5 5 0 1 0-6 0z"/><path d="M10 20h4"/></svg>;
  if(name==="paw") return <svg {...p}><circle cx="9" cy="10" r="2.5"/><circle cx="15" cy="10" r="2.5"/><circle cx="5" cy="15" r="2.5"/><circle cx="19" cy="15" r="2.5"/><ellipse cx="12" cy="16.5" rx="3" ry="2.5"/></svg>;
  if(name==="camera") return <svg {...p}><path d="M5 8h2l2-3h6l2 3h2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/><circle cx="12" cy="14" r="4"/></svg>;
  if(name==="diamond") return <svg {...p}><path d="M4 8l2-4h12l2 4-8 12z"/></svg>;
  if(name==="shield") return <svg {...p}><path d="M12 2L4 5v6a8 8 0 0 0 16 0V5l-8-3z"/><path d="M9 12l2 2 4-4"/></svg>;
  if(name==="laptop") return <svg {...p}><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 18h20v1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-1z"/></svg>;
  if(name==="chevronLeft") return <svg {...p}><path d="M15 5l-7 7 7 7"/></svg>;
  if(name==="chevronRight") return <svg {...p}><path d="M9 5l7 7-7 7"/></svg>;
  if(name==="chevronUp") return <svg {...p}><path d="M5 15l7-7 7 7"/></svg>;
  if(name==="chevronDown") return <svg {...p}><path d="M5 9l7 7 7-7"/></svg>;
  if(name==="eye") return <svg {...p}><path d="M12 4.5C5 4.5 1.5 12 1.5 12s3.5 7.5 10.5 7.5S22.5 12 22.5 12 19 4.5 12 4.5z"/><circle cx="12" cy="12" r="3.8"/></svg>;
  if(name==="eyeOff") return <svg {...p}><path d="M12 4.5C5 4.5 1.5 12 1.5 12s3.5 7.5 10.5 7.5S22.5 12 22.5 12 19 4.5 12 4.5z"/><circle cx="12" cy="12" r="3.8"/><path d="M3 3l18 18"/></svg>;
  if(!name) return null;
  return <span style={{fontSize:sz,lineHeight:1}}>{name}</span>;
}

export function DatePicker({value,onChange,theme,style,compact}){
  const text=theme.text, textMuted=theme.textMuted, surf1=theme.surf1, border=theme.border, borderStrong=theme.borderStrong, accent=theme.accent, accentBg=theme.accentBg, accentText=theme.accentText;
  const [open,setOpen]=useState(false);
  const todayDate=new Date();
  const d=value?new Date(value+"T00:00:00"):todayDate;
  const [month,setMonth]=useState(d.getMonth());
  const [year,setYear]=useState(d.getFullYear());
  const daysInMonth=new Date(year,month+1,0).getDate();
  const firstDay=new Date(year,month,1).getDay();
  const startOffset=firstDay===0?6:firstDay-1;
  const months=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const dayHeaders=["L","M","M","J","V","S","D"];
  const todayStr=today();
  const selectDay=(day)=>{
    const m=String(month+1).padStart(2,"0");
    const d=String(day).padStart(2,"0");
    onChange(`${year}-${m}-${d}`);
    setOpen(false);
  };
  const prevMonth=()=>{if(month===0){setMonth(11);setYear(y=>y-1)}else setMonth(m=>m-1)};
  const nextMonth=()=>{if(month===11){setMonth(0);setYear(y=>y+1)}else setMonth(m=>m+1)};
  const fmtDate=(dateStr)=>{
    if(!dateStr)return "";
    const dd=new Date(dateStr+"T00:00:00");
    return `${String(dd.getDate()).padStart(2,"0")} de ${months[dd.getMonth()]}, ${dd.getFullYear()}`;
  };
  const p=compact?{padding:"7px 10px",fontSize:13}:{padding:"8px 10px",fontSize:14};
  return (
    <div style={{position:"relative",...style}}>
      <button type="button" onClick={()=>setOpen(o=>!o)}
        style={{display:"block",width:"100%",boxSizing:"border-box",...p,borderRadius:8,border:`0.5px solid ${borderStrong}`,background:surf1,color:text,cursor:"pointer",textAlign:"left"}}>
        {value?fmtDate(value):"Seleccionar fecha"}
      </button>
      {open && (
        <div style={{marginTop:6,background:surf1,borderRadius:12,padding:"10px",border:`0.5px solid ${border}`}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
            <button onClick={prevMonth} type="button" style={{width:30,height:30,borderRadius:"50%",border:`0.5px solid ${border}`,background:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:text}}><Icon name="chevronLeft" size={14}/></button>
            <span style={{fontSize:13,fontWeight:500,color:text}}>{months[month]} {year}</span>
            <button onClick={nextMonth} type="button" style={{width:30,height:30,borderRadius:"50%",border:`0.5px solid ${border}`,background:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:text}}><Icon name="chevronRight" size={14}/></button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
            {dayHeaders.map(h=><div key={h} style={{textAlign:"center",fontSize:10,color:textMuted,padding:"3px 0",fontWeight:500}}>{h}</div>)}
            {Array.from({length:startOffset},(_,i)=><div key={`e${i}`}/>)}
            {Array.from({length:daysInMonth},(_,i)=>{
              const day=i+1;
              const ds=`${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
              const isToday=ds===todayStr;
              const isSelected=ds===value;
              return (
                <button key={day} type="button" onClick={()=>selectDay(day)}
                  style={{width:34,height:34,margin:"0 auto",borderRadius:"50%",border:"none",background:isSelected?accent:isToday?accentBg:"none",color:isSelected?accentText:text,cursor:"pointer",fontSize:12,fontWeight:isToday?500:400,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
