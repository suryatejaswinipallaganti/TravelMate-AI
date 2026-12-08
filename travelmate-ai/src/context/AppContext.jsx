import { createContext, useContext, useEffect, useState } from 'react'

const AppContext = createContext(null)
export const languages = ['English','Hindi','Telugu','Tamil','Spanish','French','Japanese','Chinese','German','Italian']
export function AppProvider({ children }) {
  const [source, setSource] = useState(localStorage.getItem('tm-source') || 'Auto detect')
  const [target, setTarget] = useState(localStorage.getItem('tm-target') || 'English')
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('tm-history') || '[]'))
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('tm-favorites') || '[]'))
  useEffect(() => localStorage.setItem('tm-source', source), [source])
  useEffect(() => localStorage.setItem('tm-target', target), [target])
  useEffect(() => localStorage.setItem('tm-history', JSON.stringify(history)), [history])
  useEffect(() => localStorage.setItem('tm-favorites', JSON.stringify(favorites)), [favorites])
  const saveTranslation = (original, translated, from=source, to=target) => {
    const entry = { id: crypto.randomUUID(), original, translated, from, to, date: new Date().toISOString() }
    setHistory(old => [entry, ...old])
    return entry
  }
  const toggleFavorite = entry => setFavorites(old => old.some(x => x.id === entry.id) ? old.filter(x => x.id !== entry.id) : [entry, ...old])
  return <AppContext.Provider value={{source,target,setSource,setTarget,history,setHistory,favorites,setFavorites,saveTranslation,toggleFavorite}}>{children}</AppContext.Provider>
}
export const useApp = () => useContext(AppContext)
