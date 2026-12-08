import { ArrowLeftRight } from 'lucide-react'
import { languages, useApp } from '../context/AppContext'
export default function LanguageControls({ compact=false }) {
  const { source,target,setSource,setTarget } = useApp()
  return <div className={`language-controls ${compact ? 'compact' : ''}`}>
    <label><span>FROM</span><select value={source} onChange={e=>setSource(e.target.value)}>{['Auto detect',...languages].map(x=><option key={x}>{x}</option>)}</select></label>
    <button className="swap-button" aria-label="Swap languages" onClick={()=>{setSource(target);setTarget(source==='Auto detect'?'English':source)}}><ArrowLeftRight size={17}/></button>
    <label><span>TO</span><select value={target} onChange={e=>setTarget(e.target.value)}>{languages.map(x=><option key={x}>{x}</option>)}</select></label>
  </div>
}
