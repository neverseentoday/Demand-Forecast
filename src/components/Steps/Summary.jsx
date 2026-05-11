import { useState, useEffect, useRef } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

const NGROK_URL = "https://reverend-promoter-scolding.ngrok-free.dev";

/* ─────────────────────────────────────────────
   FIELD RESOLVER — tries every possible name
───────────────────────────────────────────── */
function resolveField(data, ...keys) {
  for (const k of keys) {
    if (data[k] !== undefined && data[k] !== null && data[k] !== "") return data[k];
    // case-insensitive search
    const found = Object.keys(data).find(dk => dk.toLowerCase() === k.toLowerCase());
    if (found && data[found] !== undefined && data[found] !== null && data[found] !== "") return data[found];
  }
  return null;
}

function parseBot(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    change:     resolveField(raw, "change","Change","estimated_change","change_pct","delta","Delta","pct_change","percent_change") ?? "—",
    forecast:   resolveField(raw, "forecast","Forecast","final_forecast","forecast_value","predicted","value","units","sales","quantity") ?? "—",
    reason:     resolveField(raw, "reason","Reason","reasoning","Reasoning","explanation","Explanation","rationale","summary","insight") ?? "No reasoning provided.",
    confidence: resolveField(raw, "confidence","Confidence","confidence_score","confidence_pct","score","probability","certainty") ?? null,
  };
}

/* ─────────────────────────────────────────────
   STYLES
───────────────────────────────────────────── */
function injectStyles() {
  if (document.getElementById("sum4-styles")) return;
  const s = document.createElement("style");
  s.id = "sum4-styles";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

    @keyframes s4-up    { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes s4-in    { from{opacity:0} to{opacity:1} }
    @keyframes s4-slide { from{opacity:0;transform:translateY(36px) scale(.95)} to{opacity:1;transform:translateY(0) scale(1)} }
    @keyframes s4-msg   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    @keyframes s4-spin  { to{transform:rotate(360deg)} }
    @keyframes s4-count { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    @keyframes s4-glow  {
      0%,100%{ box-shadow:0 0 0 0 rgba(232,89,60,.5); }
      60%    { box-shadow:0 0 0 12px rgba(232,89,60,0); }
    }
    @keyframes s4-typing{
      0%,100%{ opacity:.2; transform:translateY(0); }
      50%    { opacity:1;  transform:translateY(-4px); }
    }
    @keyframes s4-glowline{
      0%,100%{ opacity:.5; }
      50%    { opacity:1; }
    }

    /* Robot mascot animations */
    @keyframes s4-robot-enter {
      0%   { opacity:0; transform:translateY(80px) scale(.7) rotate(-8deg); }
      60%  { transform:translateY(-8px) scale(1.04) rotate(2deg); }
      80%  { transform:translateY(4px) scale(.98) rotate(-1deg); }
      100% { opacity:1; transform:translateY(0) scale(1) rotate(0deg); }
    }
    @keyframes s4-robot-float {
      0%,100%{ transform:translateY(0); }
      50%    { transform:translateY(-6px); }
    }
    @keyframes s4-robot-wave {
      0%,100%{ transform:rotate(0deg); transform-origin:bottom center; }
      25%    { transform:rotate(12deg); transform-origin:bottom center; }
      75%    { transform:rotate(-8deg); transform-origin:bottom center; }
    }
    @keyframes s4-robot-eyes {
      0%,90%,100%{ transform:scaleY(1); }
      95%        { transform:scaleY(0.1); }
    }
    @keyframes s4-speech-in {
      0%   { opacity:0; transform:scale(.8) translateY(8px); }
      100% { opacity:1; transform:scale(1) translateY(0); }
    }
    @keyframes s4-robot-exit {
      0%   { opacity:1; transform:translateY(0) scale(1); }
      100% { opacity:0; transform:translateY(60px) scale(.7); }
    }
    @keyframes s4-chat-enter {
      0%   { opacity:0; transform:scale(.5) rotate(180deg); }
      60%  { transform:scale(1.1) rotate(-5deg); }
      100% { opacity:1; transform:scale(1) rotate(0deg); }
    }

    .s4-agent-card { transition:border-color .18s,box-shadow .18s,transform .2s; cursor:pointer; }
    .s4-agent-card:hover { border-color:var(--mm-accent)!important; box-shadow:0 6px 24px rgba(232,89,60,.12)!important; transform:translateY(-3px)!important; }
    .s4-trigger { transition:transform .2s cubic-bezier(.22,.68,0,1.2),box-shadow .2s; }
    .s4-trigger:hover { transform:translateY(-4px) scale(1.05)!important; }
    .s4-send { transition:all .15s ease; }
    .s4-send:hover:not(:disabled){ background:var(--mm-accent)!important; transform:scale(1.05); }
    .s4-send:disabled{ opacity:.3; cursor:not-allowed; }
    .s4-msg { animation:s4-msg .3s cubic-bezier(.22,.68,0,1.1) both; }
    .s4-input:focus{ outline:none; }
  `;
  document.head.appendChild(s);
}

/* ─────────────────────────────────────────────
   ROBOT MASCOT
───────────────────────────────────────────── */
const Robot = ({ onDismiss, hasFilters }) => {
  const [showSpeech, setShowSpeech] = useState(false);
  const [exiting,    setExiting]    = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowSpeech(true), 600);
    return () => clearTimeout(t);
  }, []);

  const handleClick = () => {
    setExiting(true);
    setTimeout(onDismiss, 500);
  };

  return (
    <div style={{
      position:"fixed", bottom:100, right:28, zIndex:1001,
      display:"flex", flexDirection:"column", alignItems:"center",
      animation: exiting ? "s4-robot-exit .5s ease forwards" : "s4-robot-enter .8s cubic-bezier(.22,.68,0,1.2) both",
    }}>
      {/* Speech bubble */}
      {showSpeech && (
        <div style={{
          background:"var(--mm-surface)",
          border:"1px solid var(--mm-border)",
          borderRadius:14, padding:"14px 16px",
          maxWidth:230, marginBottom:12,
          boxShadow:"0 8px 32px rgba(0,0,0,.15)",
          animation:"s4-speech-in .4s cubic-bezier(.22,.68,0,1.2) both",
          position:"relative",
          fontFamily:"'Inter',sans-serif",
        }}>
          <div style={{
            fontSize:12, fontWeight:700, color:"var(--mm-text)",
            letterSpacing:"-0.01em", marginBottom:5,
          }}>
            👋 Hello, I'm your Forecast Assistant!
          </div>
          <div style={{
            fontSize:11, color:"var(--mm-text-muted)", lineHeight:1.6,
          }}>
            {hasFilters
              ? "I'm ready to answer questions about your selected products and markets."
              : "Select filters from the top bar, then ask me anything about your forecasts."
            }
          </div>
          <div style={{
            marginTop:10, display:"flex", gap:8, justifyContent:"flex-end",
          }}>
            <button onClick={handleClick} style={{
              fontSize:10, fontWeight:700, padding:"4px 12px",
              borderRadius:6, border:"none",
              background:"var(--mm-text)", color:"var(--mm-surface)",
              cursor:"pointer", fontFamily:"Inter,sans-serif",
              letterSpacing:"0.01em",
              transition:"opacity .15s",
            }}>
              Let's go →
            </button>
          </div>
          {/* Bubble arrow */}
          <div style={{
            position:"absolute", bottom:-7, right:22,
            width:0, height:0,
            borderLeft:"7px solid transparent",
            borderRight:"7px solid transparent",
            borderTop:"7px solid var(--mm-border)",
          }}/>
          <div style={{
            position:"absolute", bottom:-6, right:23,
            width:0, height:0,
            borderLeft:"6px solid transparent",
            borderRight:"6px solid transparent",
            borderTop:"6px solid var(--mm-surface)",
          }}/>
        </div>
      )}

      {/* Robot body */}
      <div
        onClick={handleClick}
        title="Click to open assistant"
        style={{
          cursor:"pointer",
          animation:"s4-robot-float 3s ease infinite",
          userSelect:"none",
        }}
      >
        <svg width="64" height="72" viewBox="0 0 64 72" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Antenna */}
          <rect x="30" y="2" width="4" height="10" rx="2" fill="#1A1916"/>
          <circle cx="32" cy="2" r="3" fill="var(--mm-accent)">
            <animate attributeName="opacity" values="1;.4;1" dur="1.5s" repeatCount="indefinite"/>
          </circle>

          {/* Head */}
          <rect x="12" y="12" width="40" height="30" rx="8" fill="#1A1916"/>
          <rect x="13" y="13" width="38" height="28" rx="7" fill="#2A2825"/>

          {/* Eyes */}
          <g style={{ animation:"s4-robot-eyes 4s ease infinite" }}>
            <rect x="18" y="21" width="10" height="10" rx="3" fill="#E8593C"/>
            <rect x="36" y="21" width="10" height="10" rx="3" fill="#E8593C"/>
            <circle cx="23" cy="26" r="3" fill="rgba(255,255,255,.9)"/>
            <circle cx="41" cy="26" r="3" fill="rgba(255,255,255,.9)"/>
            <circle cx="24" cy="25" r="1.5" fill="#1A1916"/>
            <circle cx="42" cy="25" r="1.5" fill="#1A1916"/>
          </g>

          {/* Mouth */}
          <rect x="22" y="35" width="20" height="3" rx="1.5" fill="#E8593C" opacity=".7"/>
          <rect x="25" y="35" width="14" height="3" rx="1.5" fill="rgba(255,255,255,.2)"/>

          {/* Neck */}
          <rect x="28" y="42" width="8" height="5" rx="2" fill="#1A1916"/>

          {/* Body */}
          <rect x="10" y="47" width="44" height="22" rx="8" fill="#1A1916"/>
          <rect x="11" y="48" width="42" height="20" rx="7" fill="#2A2825"/>

          {/* Chest panel */}
          <rect x="16" y="52" width="32" height="11" rx="4" fill="rgba(232,89,60,.15)" stroke="rgba(232,89,60,.3)" strokeWidth="1"/>
          <rect x="18" y="55" width="8" height="2" rx="1" fill="var(--mm-accent)" opacity=".8"/>
          <rect x="28" y="55" width="8" height="2" rx="1" fill="#2D9B6F" opacity=".8"/>
          <rect x="38" y="55" width="6" height="2" rx="1" fill="#E8A23C" opacity=".8"/>

          {/* Arms */}
          <rect x="0" y="48" width="10" height="16" rx="5" fill="#2A2825" style={{ animation:"s4-robot-wave 2s ease infinite" }}/>
          <rect x="54" y="48" width="10" height="16" rx="5" fill="#2A2825"/>

          {/* Legs */}
          <rect x="16" y="69" width="12" height="3" rx="1.5" fill="#1A1916"/>
          <rect x="36" y="69" width="12" height="3" rx="1.5" fill="#1A1916"/>
        </svg>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   TYPING INDICATOR
───────────────────────────────────────────── */
const Typing = () => (
  <div style={{ display:"flex", gap:5, padding:"4px 0", alignItems:"center" }}>
    {[0,1,2].map(i => (
      <div key={i} style={{
        width:6,height:6,borderRadius:"50%",
        background:"rgba(255,255,255,.4)",
        animation:`s4-typing .9s ease ${i*.18}s infinite`,
      }}/>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   BOT RESPONSE CARD
───────────────────────────────────────────── */
const BotCard = ({ data }) => {
  const [barLoaded, setBarLoaded] = useState(false);
  const parsed = parseBot(data);
  if (!parsed) return null;

  const conf      = parseFloat(parsed.confidence);
  const hasConf   = !isNaN(conf);
  const confColor = hasConf ? (conf>=80?"#2D9B6F":conf>=60?"#C47D1A":"#E8593C") : "rgba(255,255,255,.3)";
  const isPos     = !String(parsed.change).startsWith("-");

  useEffect(() => { setTimeout(() => setBarLoaded(true), 200); }, []);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      {/* Change + Forecast */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7 }}>
        {[
          { label:"Est. Change",    value:parsed.change,   color:parsed.change==="—"?"rgba(255,255,255,.3)":isPos?"#2D9B6F":"#E8593C" },
          { label:"Final Forecast", value:parsed.forecast==="—"?parsed.forecast:`${parsed.forecast}`, color:parsed.forecast==="—"?"rgba(255,255,255,.3)":"#fff" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background:"rgba(255,255,255,.06)",
            border:"1px solid rgba(255,255,255,.09)",
            borderRadius:10, padding:"10px 12px",
          }}>
            <div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",color:"rgba(255,255,255,.35)",marginBottom:5}}>
              {label}
            </div>
            <div style={{fontSize:17,fontWeight:800,color,letterSpacing:"-0.02em",fontVariantNumeric:"tabular-nums",lineHeight:1}}>
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Reason */}
      <div style={{
        background:"rgba(255,255,255,.05)",
        border:"1px solid rgba(255,255,255,.08)",
        borderRadius:10, padding:"11px 13px",
      }}>
        <div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",color:"rgba(255,255,255,.35)",marginBottom:6}}>
          Reasoning
        </div>
        <div style={{fontSize:11.5,color:"rgba(255,255,255,.75)",lineHeight:1.7}}>
          {parsed.reason}
        </div>
      </div>

      {/* Confidence */}
      <div style={{
        background:"rgba(255,255,255,.05)",
        border:"1px solid rgba(255,255,255,.08)",
        borderRadius:10, padding:"11px 13px",
      }}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",color:"rgba(255,255,255,.35)"}}>
            Confidence
          </div>
          <div style={{fontSize:15,fontWeight:800,color:confColor,fontVariantNumeric:"tabular-nums"}}>
            {hasConf ? `${conf}%` : "—"}
          </div>
        </div>
        <div style={{height:3,background:"rgba(255,255,255,.1)",borderRadius:2,overflow:"hidden"}}>
          <div style={{
            height:"100%",borderRadius:2,
            background:confColor,
            width: barLoaded && hasConf ? `${conf}%` : "0%",
            transition:"width 1.1s cubic-bezier(.22,.68,0,1.1)",
          }}/>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   NO FILTERS CARD
───────────────────────────────────────────── */
const NoFiltersMsg = () => (
  <div style={{
    background:"rgba(232,89,60,.07)",
    border:"1px solid rgba(232,89,60,.2)",
    borderRadius:10, padding:"13px 14px",
  }}>
    <div style={{fontSize:11,fontWeight:700,color:"rgba(232,89,60,.9)",marginBottom:5,letterSpacing:"-0.01em"}}>
      Filters not selected
    </div>
    <div style={{fontSize:11,color:"rgba(255,255,255,.55)",lineHeight:1.65}}>
      I need a bit more context to help you — please select a SKU, City, Channel, or Distributor from the top filter bar, then ask me again. I'll be right here! 😊
    </div>
  </div>
);

const ChatPanel = ({ filters, isOpen, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input,    setInput]    = useState("");
  const [thinking, setThinking] = useState(false);
  const msgEnd   = useRef(null);
  const inputRef = useRef(null);

  const itemId = [filters?.SKU, filters?.Channel, filters?.City, filters?.Distributor]
    .filter(v => v && v !== "ALL").join("_");
  const hasFilters = itemId.length > 0;

  useEffect(() => { msgEnd.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, thinking]);
  useEffect(() => { if (isOpen) setTimeout(() => inputRef.current?.focus(), 350); }, [isOpen]);

  /* greeting */
  useEffect(() => {
    if (!isOpen || messages.length > 0) return;
    const greeting = hasFilters
      ? `I'm ready! You're viewing **${itemId}**. Ask me about demand forecasts, accuracy, what's driving changes, or what adjustments have been made.`
      : "Hi there! Please select at least one filter (SKU, City, Channel, or Distributor) from the top bar — once you do, I can give you precise, data-backed answers.";
    setMessages([{ type:"bot", isText:true, text:greeting }]);
  }, [isOpen]);

  /* reset on filter change */
  useEffect(() => {
    if (messages.length === 0) return;
    setMessages([]);
  }, [itemId]);

  const send = async () => {
    if (!input.trim() || thinking) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(m => [...m, { type:"user", text:userMsg }]);

    if (!hasFilters) {
      setMessages(m => [...m, { type:"bot", isNoFilter:true }]);
      return;
    }

    setThinking(true);
    try {
      const body = {
        prompt:      userMsg,
        item_id:     itemId,
      };
      if (filters?.City        && filters.City        !== "ALL") body.city        = filters.City;
      if (filters?.SKU         && filters.SKU         !== "ALL") body.SKU         = filters.SKU;
      if (filters?.Channel     && filters.Channel     !== "ALL") body.channel     = filters.Channel;
      if (filters?.Distributor && filters.Distributor !== "ALL") body.distributor = filters.Distributor;

      const res  = await fetch(`${NGROK_URL}/chat`, {
        method:"POST",
        headers:{ "Content-Type":"application/json","ngrok-skip-browser-warning":"true" },
        body:JSON.stringify(body),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      console.log("Chat response:", raw); // keep for debugging
      setMessages(m => [...m, { type:"bot", data:raw, isText:false }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(m => [...m, { type:"bot", isText:true, text:"The backend couldn't be reached right now. Please check your ngrok tunnel and try again." }]);
    } finally {
      setThinking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position:"fixed", bottom:100, right:28, zIndex:1000,
      width:400, height:590,
      background:"linear-gradient(160deg,rgba(28,26,24,.98) 0%,rgba(18,17,15,.99) 100%)",
      border:"1px solid rgba(255,255,255,.09)",
      borderRadius:22,
      boxShadow:"0 40px 100px rgba(0,0,0,.55),0 10px 28px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.09),inset 0 -1px 0 rgba(0,0,0,.4)",
      display:"flex", flexDirection:"column",
      overflow:"hidden",
      animation:"s4-slide .4s cubic-bezier(.22,.68,0,1.12) both",
      fontFamily:"'Inter',sans-serif",
      backdropFilter:"blur(24px)",
    }}>

      {/* Glow top edge */}
      <div style={{
        position:"absolute",top:0,left:"15%",right:"15%",height:1,
        background:"linear-gradient(90deg,transparent,rgba(232,89,60,.55),transparent)",
        animation:"s4-glowline 3s ease infinite",pointerEvents:"none",
      }}/>

      {/* Header */}
      <div style={{
        padding:"15px 18px 13px",
        borderBottom:"1px solid rgba(255,255,255,.07)",
        background:"linear-gradient(180deg,rgba(255,255,255,.04) 0%,transparent 100%)",
        flexShrink:0,
      }}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{
            width:38,height:38,borderRadius:11,flexShrink:0,
            background:"linear-gradient(135deg,#E8593C 0%,#C84020 100%)",
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:18,color:"#fff",
            boxShadow:"0 4px 14px rgba(232,89,60,.45),inset 0 1px 0 rgba(255,255,255,.25)",
          }}>
            ✦
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:"-0.02em",lineHeight:1}}>
              Forecast Assistant
            </div>
            <div style={{fontSize:10,marginTop:4,fontWeight:500}}>
              {hasFilters
                ? <span style={{color:"#2D9B6F"}}>● Active · {itemId}</span>
                : <span style={{color:"rgba(232,89,60,.7)"}}>● Select filters to begin</span>
              }
            </div>
          </div>
          <button onClick={onClose} style={{
            width:30,height:30,borderRadius:8,border:"none",
            background:"rgba(255,255,255,.07)",
            color:"rgba(255,255,255,.45)",fontSize:16,cursor:"pointer",
            display:"flex",alignItems:"center",justifyContent:"center",
            transition:"all .15s",fontFamily:"Inter,sans-serif",flexShrink:0,
          }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.15)";e.currentTarget.style.color="#fff";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.07)";e.currentTarget.style.color="rgba(255,255,255,.45)";}}
          >×</button>
        </div>

        {/* Active filter pills */}
        {hasFilters && (
          <div style={{display:"flex",gap:5,marginTop:11,flexWrap:"wrap"}}>
            {[
              {k:"SKU",         v:filters?.SKU},
              {k:"Channel",     v:filters?.Channel},
              {k:"City",        v:filters?.City},
              {k:"Distributor", v:filters?.Distributor},
            ].filter(({v}) => v && v!=="ALL").map(({k,v}) => (
              <div key={k} style={{
                fontSize:9,fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",
                background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.1)",
                borderRadius:5,padding:"2px 8px",color:"rgba(255,255,255,.5)",
              }}>
                {k}: <span style={{color:"rgba(255,255,255,.85)"}}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Messages */}
      <div style={{
        flex:1,overflowY:"auto",
        padding:"16px 14px",
        display:"flex",flexDirection:"column",gap:14,
        scrollbarWidth:"thin",scrollbarColor:"rgba(255,255,255,.08) transparent",
      }}>
        {messages.map((msg,i) => (
          <div key={i} className="s4-msg" style={{
            display:"flex",
            flexDirection:msg.type==="user"?"row-reverse":"row",
            alignItems:"flex-start",gap:9,
          }}>
            <div style={{
              width:28,height:28,borderRadius:8,flexShrink:0,
              background:msg.type==="user"
                ?"rgba(255,255,255,.1)"
                :"linear-gradient(135deg,#E8593C,#C84020)",
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:msg.type==="user"?10:13,fontWeight:800,color:"#fff",marginTop:2,
              boxShadow:msg.type==="bot"?"0 3px 10px rgba(232,89,60,.35)":"none",
            }}>
              {msg.type==="user"?"U":"✦"}
            </div>

            <div style={{maxWidth:"85%"}}>
              {msg.type==="user" ? (
                <div style={{
                  background:"rgba(255,255,255,.09)",border:"1px solid rgba(255,255,255,.12)",
                  borderRadius:"12px 3px 12px 12px",padding:"10px 13px",
                  fontSize:12,color:"rgba(255,255,255,.88)",lineHeight:1.65,
                }}>
                  {msg.text}
                </div>
              ) : msg.isNoFilter ? (
                <NoFiltersMsg/>
              ) : msg.isText ? (
                <div style={{
                  background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.07)",
                  borderRadius:"3px 12px 12px 12px",padding:"11px 13px",
                  fontSize:12,color:"rgba(255,255,255,.7)",lineHeight:1.65,
                }}>
                  {msg.text}
                </div>
              ) : (
                <div style={{
                  background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",
                  borderRadius:"3px 12px 12px 12px",padding:"13px 13px",
                }}>
                  <BotCard data={msg.data}/>
                </div>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className="s4-msg" style={{display:"flex",alignItems:"flex-start",gap:9}}>
            <div style={{
              width:28,height:28,borderRadius:8,flexShrink:0,
              background:"linear-gradient(135deg,#E8593C,#C84020)",
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:13,fontWeight:800,color:"#fff",
              boxShadow:"0 3px 10px rgba(232,89,60,.35)",
            }}>✦</div>
            <div style={{
              background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.07)",
              borderRadius:"3px 12px 12px 12px",padding:"12px 16px",
            }}>
              <Typing/>
            </div>
          </div>
        )}
        <div ref={msgEnd}/>
      </div>

      {/* Input */}
      <div style={{
        padding:"12px 14px 16px",
        borderTop:"1px solid rgba(255,255,255,.06)",
        background:"rgba(0,0,0,.25)",flexShrink:0,
      }}>
        <div style={{
          display:"flex",gap:8,alignItems:"center",
          background:"rgba(255,255,255,.06)",
          border:"1px solid rgba(255,255,255,.1)",
          borderRadius:13,padding:"8px 8px 8px 14px",
          transition:"border-color .15s",
        }}
          onFocusCapture={e=>e.currentTarget.style.borderColor="rgba(255,255,255,.28)"}
          onBlurCapture={e=>e.currentTarget.style.borderColor="rgba(255,255,255,.1)"}
        >
          <input ref={inputRef} className="s4-input"
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()}
            placeholder={hasFilters?"Ask about forecasts, demand shifts…":"Select filters to ask questions…"}
            style={{
              flex:1,border:"none",background:"transparent",
              fontSize:12,color:"rgba(255,255,255,.85)",
              fontFamily:"Inter,sans-serif",outline:"none",
            }}
          />
          <button className="s4-send"
            onClick={send}
            disabled={!input.trim()||thinking}
            style={{
              width:34,height:34,borderRadius:9,border:"none",
              background:"rgba(255,255,255,.11)",
              color:"rgba(255,255,255,.75)",fontSize:15,
              cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
              fontWeight:700,flexShrink:0,
            }}
          >↑</button>
        </div>
        <div style={{
          fontSize:9,color:"rgba(255,255,255,.18)",
          marginTop:8,textAlign:"center",fontWeight:600,
          letterSpacing:"0.1em",textTransform:"uppercase",
        }}>
          Powered by AWS Agentic Forecasting
        </div>
      </div>
    </div>
  );
};


export default function Summary() {
  const navigate          = useNavigate();
  const { filters }       = useOutletContext();
  const [chatOpen,   setChatOpen]   = useState(false);
  const [showRobot,  setShowRobot]  = useState(false);
  const [robotGone,  setRobotGone]  = useState(false);
  const [counted,    setCounted]    = useState(false);
  const kpiRef = useRef(null);

  useEffect(() => { injectStyles(); }, []);

  /* Show robot after 1.5s delay */
  useEffect(() => {
    const t = setTimeout(() => setShowRobot(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setCounted(true); }, { threshold:.3 });
    if (kpiRef.current) obs.observe(kpiRef.current);
    return () => obs.disconnect();
  }, []);

  const handleRobotDismiss = () => {
    setRobotGone(true);
    setTimeout(() => { setShowRobot(false); setChatOpen(true); }, 500);
  };

  const hasFilters = [filters?.SKU, filters?.Channel, filters?.City, filters?.Distributor]
    .filter(v => v && v !== "ALL").length > 0;

  const activeFilterCount = [filters?.SKU, filters?.Channel, filters?.City, filters?.Distributor]
    .filter(v => v && v !== "ALL").length;

  const kpis = [
    { value:"+17pts", label:"Overall forecast accuracy improvement", accent:true  },
    { value:"3",      label:"External factors now incorporated",      accent:false },
    { value:"3",      label:"Structural model fixes applied",          accent:false },
    { value:"<5min",  label:"End-to-end loop time",                   accent:true  },
  ];

  const agents = [
    { num:"01", name:"Regressor",  desc:"Explains past demand variation with evidence from external signals",     path:"/regressor"  },
    { num:"02", name:"Diagnosis",  desc:"Runs continuous backtesting, identifies where the model fails and why", path:"/diagnosis"  },
    { num:"03", name:"Adjustment", desc:"Fine-tunes the model with new data and features, verifies improvement", path:"/adjustment" },
  ];

  const rows = [
    ["Black-box model output — no explanation of what drives the forecast",  "Every forecast comes with evidence-backed factor analysis"],
    ["Manual spreadsheet overrides — subjective, never retired",              "Model self-corrects through structured, traceable fine-tuning"],
    ["Quarterly post-mortem — if it happens at all",                         "Continuous backtesting surfaces errors as they emerge"],
    ["Gut-feel adjustments from planner intuition",                          "Adjustments grounded in competitor data, weather, social signals"],
    ["Months from error detection to model fix",                             "Minutes from diagnosis to fine-tuned model with verified improvement"],
  ];

  return (
    <div style={{ fontFamily:"'Inter',sans-serif", position:"relative" }}>
      <div className="mm-main" style={{ padding:"28px 40px" }}>

        {/* Header */}
        <div style={{ marginBottom:28, animation:"s4-up .4s ease both" }}>
          <div className="mm-label">The Full Loop</div>
          <h1 className="mm-headline">
            Forecasts that explain, diagnose,<br/>and correct themselves
          </h1>
          <p className="mm-subheadline">
            Three specialised agents working as a continuous loop. What used to take a team
            of analysts months now happens automatically in minutes — and the model gets better every cycle.
          </p>
        </div>

        {/* Agent flow */}
        <div style={{ display:"flex",alignItems:"stretch",gap:0,marginBottom:24,animation:"s4-up .4s .06s ease both" }}>
          {agents.map(({ num, name, desc, path }, i) => (
            <div key={num} style={{ display:"flex",alignItems:"center",flex:1 }}>
              <div className="mm-card s4-agent-card"
                onClick={() => navigate(path)}
                style={{ flex:1,padding:"20px 18px",textAlign:"center" }}
              >
                <div style={{ fontSize:11,fontWeight:700,color:"var(--mm-text-hint)",letterSpacing:"0.08em",marginBottom:8 }}>{num}</div>
                <div style={{ fontWeight:700,fontSize:14,marginBottom:8,letterSpacing:"-0.01em" }}>{name}</div>
                <div style={{ fontSize:11,color:"var(--mm-text-muted)",lineHeight:1.65 }}>{desc}</div>
              </div>
              {i<2&&<div style={{fontSize:14,color:"var(--mm-border)",padding:"0 10px",flexShrink:0}}>→</div>}
            </div>
          ))}
        </div>

        {/* KPI strip */}
        <div ref={kpiRef} style={{
          display:"grid",gridTemplateColumns:"repeat(4,1fr)",
          gap:1,marginBottom:24,
          background:"var(--mm-border)",border:"1px solid var(--mm-border)",
          borderRadius:12,overflow:"hidden",
          animation:"s4-up .4s .12s ease both",
        }}>
          {kpis.map(({ value, label, accent }, i) => (
            <div key={label} style={{ background:"var(--mm-surface)",padding:"18px 20px" }}>
              <div style={{
                fontSize:28,fontWeight:900,letterSpacing:"-0.04em",
                color:accent?"var(--mm-accent)":"var(--mm-text)",
                marginBottom:6,lineHeight:1,
                animation:counted?`s4-count .45s ease ${i*.07}s both`:"none",
              }}>{value}</div>
              <div style={{ fontSize:11,color:"var(--mm-text-muted)",lineHeight:1.5 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Comparison table */}
        <div style={{ border:"1px solid var(--mm-border)",borderRadius:12,overflow:"hidden",animation:"s4-up .4s .18s ease both" }}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr" }}>
            <div style={{ padding:"11px 20px",background:"var(--mm-bg)",fontSize:9,fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"var(--mm-text-muted)",borderBottom:"1px solid var(--mm-border)" }}>
              Traditional Forecasting
            </div>
            <div style={{ padding:"11px 20px",background:"var(--mm-text)",fontSize:9,fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"rgba(255,255,255,.45)",borderBottom:"1px solid rgba(255,255,255,.07)" }}>
              Agentic Forecasting
            </div>
          </div>
          {rows.map(([trad,agent],i) => (
            <div key={i} style={{ display:"grid",gridTemplateColumns:"1fr 1fr" }}>
              <div style={{ padding:"13px 20px",fontSize:12,color:"var(--mm-text-muted)",lineHeight:1.65,background:"var(--mm-surface)",borderBottom:i<rows.length-1?"1px solid var(--mm-border)":"none",borderRight:"1px solid var(--mm-border)" }}>
                {trad}
              </div>
              <div style={{ padding:"13px 20px",fontSize:12,color:"rgba(255,255,255,.78)",lineHeight:1.65,background:"var(--mm-text)",borderBottom:i<rows.length-1?"1px solid rgba(255,255,255,.06)":"none" }}>
                {agent}
              </div>
            </div>
          ))}
        </div>

        <p style={{ marginTop:28,fontSize:12,color:"var(--mm-text-hint)",fontStyle:"italic",textAlign:"center",lineHeight:1.7,animation:"s4-up .4s .24s ease both" }}>
          "Your current process can't close the loop fast enough to keep up with how quickly your market is changing."
        </p>
      </div>

      {/* ── Robot mascot ── */}
      {showRobot && !chatOpen && (
        <Robot
          onDismiss={handleRobotDismiss}
          hasFilters={hasFilters}
          exiting={robotGone}
        />
      )}

      {/* ── Chat trigger button ── */}
      {(!showRobot || robotGone) && (
        <button
          className="s4-trigger"
          onClick={() => setChatOpen(o => !o)}
          style={{
            position:"fixed", bottom:28, right:28, zIndex:999,
            width:56, height:56, borderRadius:16, border:"none",
            cursor:"pointer",
            background:chatOpen
              ?"linear-gradient(135deg,#2A2825 0%,#1A1916 100%)"
              :"linear-gradient(135deg,#E8593C 0%,#C84020 100%)",
            display:"flex", alignItems:"center", justifyContent:"center",
            color:"#fff", fontSize:22,
            boxShadow:chatOpen
              ?"0 8px 24px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.1)"
              :"0 8px 28px rgba(232,89,60,.45),0 2px 8px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.25)",
            animation:"s4-chat-enter .5s cubic-bezier(.22,.68,0,1.2) both",
            fontFamily:"Inter,sans-serif",
          }}
        >
          {chatOpen
            ? <span style={{fontSize:20,fontWeight:300}}>×</span>
            : <span>✦</span>
          }
          {!chatOpen && (
            <div style={{
              position:"absolute", inset:-2, borderRadius:18,
              border:"2px solid rgba(232,89,60,.35)",
              animation:"s4-glow 2.5s ease infinite",
              pointerEvents:"none",
            }}/>
          )}
          {!chatOpen && activeFilterCount > 0 && (
            <div style={{
              position:"absolute", top:-5, right:-5,
              width:18, height:18, borderRadius:"50%",
              background:"#2D9B6F", border:"2px solid var(--mm-surface)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:9, fontWeight:800, color:"#fff",
              boxShadow:"0 2px 8px rgba(45,155,111,.4)",
            }}>
              {activeFilterCount}
            </div>
          )}
        </button>
      )}

      {/* Tooltip */}
      {!chatOpen && (!showRobot || robotGone) && (
        <div style={{
          position:"fixed", bottom:38, right:98, zIndex:998,
          background:"var(--mm-text)", color:"#fff",
          fontSize:11, fontWeight:600, padding:"6px 12px",
          borderRadius:8, whiteSpace:"nowrap",
          boxShadow:"0 4px 16px rgba(0,0,0,.2)",
          letterSpacing:"-0.01em",
          animation:"s4-in .3s .5s ease both",
          fontFamily:"Inter,sans-serif",
          pointerEvents:"none",
        }}>
          Forecast Assistant
          {activeFilterCount > 0 && (
            <span style={{marginLeft:7,color:"#2D9B6F",fontSize:10}}>
              {activeFilterCount} filter{activeFilterCount>1?"s":""} active
            </span>
          )}
          <div style={{
            position:"absolute",right:-5,top:"50%",transform:"translateY(-50%)",
            width:0,height:0,
            borderTop:"5px solid transparent",
            borderBottom:"5px solid transparent",
            borderLeft:"5px solid var(--mm-text)",
          }}/>
        </div>
      )}

      {/* Chat panel */}
      <ChatPanel
        filters={filters}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
      />
    </div>
  );
}