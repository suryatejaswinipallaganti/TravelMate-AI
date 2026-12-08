import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
export default function FeatureCard({icon:Icon,title,description,to,number,wide=false}){return <Link to={to} className={`feature-card ${wide?'feature-wide':''}`}><div className="feature-card-top"><span className="feature-icon"><Icon size={20}/></span><span className="feature-number">{number}</span></div><div><h3>{title}</h3><p>{description}</p></div><span className="feature-arrow"><ArrowUpRight size={18}/></span></Link>}
