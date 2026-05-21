import { useState, useEffect } from 'react';

export default function App(){
  const [best,setBest]=useState(null);
  const [query,setQuery]=useState('');
  const [out,setOut]=useState('');
  const API=import.meta.env.VITE_API;

  useEffect(()=>{
    fetch(`${API}/api/best-stock`).then(r=>r.json()).then(setBest);
  },[]);

  async function run(){
    const r=await fetch(`${API}/api/analyze`,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({prompt:query})
    });
    const d=await r.json();
    setOut(d.output);
  }

  return (
    <div style={{padding:20,color:'#fff',background:'#0b0f1a',minHeight:'100vh'}}>
      <h1>StockSage AI</h1>
      {best && <div>
        <h2>Best Stock Today</h2>
        <p>{best.name}</p>
        <p>Score: {best.score.toFixed(1)}/10</p>
      </div>}

      <input value={query} onChange={e=>setQuery(e.target.value)} placeholder='Ask...' />
      <button onClick={run}>Analyze</button>

      <pre>{out}</pre>
    </div>
  );
}