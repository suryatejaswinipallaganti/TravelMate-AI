import { useMemo, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Mic2, MapPinned, MessageCircle, Languages, Clock3, Heart, ShieldAlert, ArrowRight, Upload, Copy, Volume2, Trash2, Search, Star, Download, MapPin, Send, Image as ImageIcon, Wifi, WifiOff, Check, LoaderCircle } from 'lucide-react'
import Tesseract from 'tesseract.js'
import LanguageControls from '../components/LanguageControls'
import FeatureCard from '../components/FeatureCard'
import { useApp, languages } from '../context/AppContext'
import { translateText } from '../services/translation'
import TravelMap from '../components/TravelMap'
import { supabase } from '../lib/supabase'
function PageTitle({ eyebrow, title, description, children }) { return <div className="page-title"><div><div className="section-kicker">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</div> }
function Notice({ children }) { return <div className="notice"><span>i</span><p>{children}</p></div> }
function AudioButton({ text }) { const speak = () => { if (!('speechSynthesis' in window)) { alert('Text-to-speech is not supported in this browser.'); return } window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); window.speechSynthesis.speak(u) }; return <button className="icon-action" onClick={speak} title="Play audio"><Volume2 size={17} /></button> }

export function Dashboard() { const { source, target, history, favorites } = useApp(); return <><div className="dashboard-welcome"><div><div className="section-kicker">YOUR TRAVEL COMPANION</div><h1>Where can we help you <em>today?</em></h1><p>Pick a tool and make your next step a little easier.</p></div><div className="welcome-stamp"><MapPinned size={20} /><span>READY WHEN<br />YOU ARE</span></div></div><div className="language-banner"><div><span className="language-banner-label">YOUR LANGUAGE PAIR</span><strong>{source} <span>→</span> {target}</strong></div><LanguageControls compact /></div><div className="quick-actions"><Link to="/app/image"><Camera /><span><b>Translate an image</b><small>Read signs, menus and more</small></span><ArrowRight /></Link><Link to="/app/voice"><Mic2 /><span><b>Start a conversation</b><small>Speak across languages</small></span><ArrowRight /></Link><Link to="/app/guide"><MapPinned /><span><b>Explore nearby</b><small>Find your next stop</small></span><ArrowRight /></Link></div><div className="dashboard-section-head"><div><div className="section-kicker">YOUR TOOLKIT</div><h2>Everything in one place</h2></div><span>8 FEATURES</span></div><div className="dashboard-grid"><FeatureCard number="01" icon={Camera} title="Camera-based OCR" description="Extract and translate text from an image." to="/app/image" /><FeatureCard number="02" icon={Mic2} title="Real-time voice" description="Translate spoken conversations." to="/app/voice" /><FeatureCard number="03" icon={Languages} title="Multiple languages" description="Manage your source and target languages." to="/app/settings" /><FeatureCard number="04" icon={WifiOff} title="Offline translation" description="Manage language packs and saved phrases." to="/app/offline" /><FeatureCard number="05" icon={MapPinned} title="Smart tourist guide" description="Discover places and plan your route." to="/app/guide" /><FeatureCard number="06" icon={MessageCircle} title="AI travel chatbot" description="Ask about customs, transport and travel." to="/app/chat" /><FeatureCard number="07" icon={Heart} title="History & favorites" description="Keep useful translations close." to="/app/history" /><FeatureCard number="08" icon={ShieldAlert} title="Emergency assistant" description="Access essential phrases quickly." to="/app/emergency" /></div><div className="dashboard-bottom"><div className="mini-panel"><div className="panel-heading"><h3>Recent translations</h3><Link to="/app/history">View history <ArrowRight size={14} /></Link></div>{history.length ? history.slice(0, 2).map(x => <div className="mini-entry" key={x.id}><span>{x.original}</span><b>{x.translated}</b></div>) : <p className="empty-small">Your recent translations will appear here.</p>}</div><div className="mini-panel"><div className="panel-heading"><h3>Saved favorites</h3><Link to="/app/favorites">View all <ArrowRight size={14} /></Link></div>{favorites.length ? favorites.slice(0, 2).map(x => <div className="mini-entry" key={x.id}><span>{x.original}</span><b>{x.translated}</b></div>) : <p className="empty-small">Save a phrase to find it quickly later.</p>}</div></div><Link to="/app/emergency" className="emergency-shortcut"><ShieldAlert /><span><b>Need help in a hurry?</b><small>Open essential emergency phrases</small></span><ArrowRight /></Link></> }


export function ImageTranslator() {
  const { source, target, saveTranslation } = useApp();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [error, setError] = useState("");
  const [translating, setTranslating] = useState(false);

  const translatingRef = useRef(false);
  const savedTranslationRef = useRef(new Set());

  // Tesseract OCR language codes
  const ocrLanguageCodes = {
    English: "eng",
    Hindi: "hin",
    Telugu: "tel",
    Tamil: "tam",
    Spanish: "spa",
    French: "fra",
    Japanese: "jpn",
    Chinese: "chi_sim",
    German: "deu",
    Italian: "ita",
  };

  // Select an image
  const choose = (selectedFile) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setText("");
    setTranslated("");
    setError("");
  };

  // Extract text using multilingual OCR
  const extract = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setBusy(true);
    setError("");
    setText("");
    setTranslated("");

    try {
      const selectedLanguage =
        source === "Auto detect" ? "English" : source;

      const ocrLanguage =
        ocrLanguageCodes[selectedLanguage] || "eng";

      const result = await Tesseract.recognize(
        file,
        ocrLanguage,
        {
          logger: (info) => {
            console.log("OCR progress:", info);
          },
        }
      );

      const extractedText = result.data.text.trim();

      if (!extractedText) {
        setError(
          "No readable text found. Try a clearer image with better lighting."
        );
        return;
      }

      setText(extractedText);
    } catch (err) {
      console.error("OCR error:", err);

      setError(
        "Text extraction failed. Check your internet connection and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  // Translate extracted text
  const doTranslate = async () => {
    if (!text.trim() || translatingRef.current) {
      return;
    }

    translatingRef.current = true;
    setTranslating(true);
    setError("");

    try {
      const value = await translateText(text, source, target);

      setTranslated(value);

      // Create a unique key for this translation request.
      const key = JSON.stringify([text.trim(), source, target]);

      // Save only once for the same text and language pair.
      if (!savedTranslationRef.current.has(key)) {
        saveTranslation(text, value);
        savedTranslationRef.current.add(key);
      }

    } catch (err) {
      setError(err.message || "Translation failed. Please try again.");
    } finally {
      translatingRef.current = false;
      setTranslating(false);
    }
  };

  // Remove selected image
  const removeImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(null);
    setPreview("");
    setText("");
    setTranslated("");
    setError("");
  };

  return (
    <>
      <PageTitle
        eyebrow="01 / SEE & UNDERSTAND"
        title="Translate an image"
        description="Photograph a sign, menu or document to translate its text."
      />

      <LanguageControls />

      <div className="tool-panel">
        <div className="upload-zone">
          <input
            id="image-file"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => choose(e.target.files?.[0])}
          />

          {preview ? (
            <img
              className="upload-preview"
              src={preview}
              alt="Selected image preview"
            />
          ) : (
            <label
              htmlFor="image-file"
              className="upload-prompt"
            >
              <span className="upload-icon">
                <Upload />
              </span>

              <b>Drop an image here, or browse</b>

              <small>
                JPG, PNG or WEBP · Use your camera or gallery
              </small>

              <span className="button button-outline">
                Choose image
              </span>
            </label>
          )}
        </div>

        {preview && (
          <div className="upload-actions">
            <button
              className="button button-outline"
              onClick={removeImage}
              disabled={busy}
            >
              Remove image
            </button>

            <button
              className="button button-primary"
              onClick={extract}
              disabled={busy}
            >
              {busy ? (
                <>
                  <LoaderCircle className="spin" />
                  Extracting text...
                </>
              ) : (
                <>
                  <ImageIcon size={16} />
                  Extract text with OCR
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {text && (
        <div className="result-panel">
          <div className="result-heading">
            <h3>Extracted text</h3>
            <span className="status-tag">
              OCR complete
            </span>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
          />

          <div className="result-actions">
            <button
              className="button button-primary"
              onClick={doTranslate}
              disabled={translating}
            >
              {translating ? (
                <>
                  <LoaderCircle className="spin" />
                  Translating...
                </>
              ) : (
                <>
                  Translate text
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            {translated && (
              <div className="translated-output">
                <div className="result-heading">
                  <h3>Translation</h3>
                  <AudioButton text={translated} />
                </div>

                <p>{translated}</p>

                <button
                  className="icon-action"
                  onClick={() =>
                    navigator.clipboard?.writeText(translated)
                  }
                  title="Copy translation"
                >
                  <Copy size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <Notice>
        Supports English, Hindi, Telugu, Tamil, Spanish,
        French, Japanese, Chinese, German and Italian OCR.
        Select the image's language before extracting text.
        Translation requires a connected backend service.
      </Notice>
    </>
  );
}


export function VoiceTranslator() { const { source, target, saveTranslation } = useApp(); const [listening, setListening] = useState(false), [original, setOriginal] = useState(''), [translated, setTranslated] = useState(''), [error, setError] = useState(''); const start = () => { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { setError('Speech recognition is not supported in this browser. Try the latest Chrome or Edge.'); return } const rec = new SR(); rec.lang = ({ English: 'en-US', Hindi: 'hi-IN', Telugu: 'te-IN', Tamil: 'ta-IN', Spanish: 'es-ES', French: 'fr-FR', Japanese: 'ja-JP', Chinese: 'zh-CN' }[source] || 'en-US'); rec.interimResults = false; rec.onstart = () => { setListening(true); setError('') }; rec.onresult = e => { setOriginal(e.results[0][0].transcript); setTranslated(''); }; rec.onerror = () => setError('Could not capture speech. Check microphone permission and try again.'); rec.onend = () => setListening(false); rec.start() }; return <><PageTitle eyebrow="02 / SPEAK & CONNECT" title="Let the conversation flow" description="Speak naturally. Your browser can turn speech into text; connect a translation service for translated results." /><LanguageControls /><div className="voice-workspace"><div className="voice-side"><span className="language-label">YOU SPEAK · {source}</span><button className={`record-button ${listening ? 'recording' : ''}`} onClick={start}><Mic2 size={30} /></button><b>{listening ? 'Listening…' : 'Tap to speak'}</b><small>{listening ? 'Speak clearly into your microphone' : 'Your speech will appear below'}</small><div className="transcript-box">{original || 'Your recognized speech will appear here.'}</div></div><div className="voice-divider"><ArrowRight /></div><div className="voice-side"><span className="language-label">TRANSLATION · {target}</span><div className="translated-icon"><Languages size={29} /></div><b>Translated speech</b><small>Translation output appears here</small><div className="transcript-box">{translated || 'Your translated message will appear here.'}</div>{translated && <AudioButton text={translated} />}</div></div>{original && <div className="result-actions"><button className="button button-primary" onClick={async () => { try { const t = await translateText(original, source, target); setTranslated(t); saveTranslation(original, t) } catch (e) { setError(e.message) } }}>Translate recognized speech</button><button className="button button-outline" onClick={() => { setOriginal(''); setTranslated('') }}>Clear</button></div>}{error && <div className="error-message">{error}</div>}<Notice>Speech recognition support varies by browser and language. Live two-way translated conversation requires a speech and translation backend.</Notice></> }


export function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000";

  const send = async () => {
    const question = value.trim();

    if (!question || busy) return;

    setValue("");
    setError("");

    setMessages((previous) => [
      ...previous,
      { role: "user", text: question },
    ]);

    setBusy(true);

    try {
      // Get the current Supabase access token
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const token = data.session?.access_token;

      if (!token) {
        throw new Error(
          "Your session has expired. Please sign in again."
        );
      }

      // Send the question to the FastAPI backend
      const response = await fetch(
        `${API_BASE_URL}/api/chatbot/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            question,
            language: "English",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail ||
          "Unable to get an AI response."
        );
      }

      if (!result.answer) {
        throw new Error("The AI returned an empty response.");
      }

      // Display Gemini's response
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: result.answer,
        },
      ]);

    } catch (err) {
      console.error("Chatbot error:", err);

      setError(
        err.message ||
        "Chatbot is temporarily unavailable. Please try again."
      );

    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="06 / ASK & DISCOVER"
        title="TravelMate Assistant"
        description="Ask about places, local customs, transport and travel planning."
      />

      <div className="chat-suggestions">
        {[
          "What should I visit nearby?",
          "How does public transport work here?",
          "What local customs should I know?",
        ].map((question) => (
          <button
            key={question}
            onClick={() => setValue(question)}
            disabled={busy}
          >
            {question}
            <ArrowRight size={14} />
          </button>
        ))}
      </div>

      <div className="chat-window">
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <span>
                <MessageCircle />
              </span>

              <h3>Where would you like to go?</h3>

              <p>
                Ask a travel question to get started.
              </p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                className={`chat-message ${message.role}`}
                key={index}
              >
                <span>
                  {message.role === "user" ? "YOU" : "TM"}
                </span>

                <p>{message.text}</p>
              </div>
            ))
          )}

          {busy && (
            <div className="chat-message assistant">
              <span>TM</span>
              <p>
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
                Thinking...
              </p>
            </div>
          )}

          {error && (
            <div className="notice">
              <span>!</span>
              <p>{error}</p>
            </div>
          )}
        </div>

        <div className="chat-compose">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Ask a travel question..."
            disabled={busy}
          />

          <button
            className="button button-primary"
            onClick={send}
            disabled={busy || !value.trim()}
            aria-label="Send message"
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Send size={17} />
            )}
          </button>
        </div>
      </div>

      <Notice>
        TravelMate AI is powered by Gemini. Responses may
        occasionally be delayed.
      </Notice>
    </>
  );
}



export function TouristGuide() {
  return (
    <>
      <PageTitle
        eyebrow="05 / FIND YOUR WAY"
        title="Explore your surroundings"
        description="Search for attractions, restaurants and places at your destination."
      />

      <TravelMap />

      <Notice>
        Search for a destination to discover nearby attractions,
        restaurants and hotels. Location information is retrieved
        from Geoapify.
      </Notice>
    </>
  )
}

export function HistoryPage({ favoritesOnly = false }) { const { history, setHistory, favorites, setFavorites, toggleFavorite } = useApp(); const [query, setQuery] = useState(''); const entries = (favoritesOnly ? favorites : history).filter(x => (x.original + x.translated).toLowerCase().includes(query.toLowerCase())); const remove = id => favoritesOnly ? setFavorites(x => x.filter(y => y.id !== id)) : setHistory(x => x.filter(y => y.id !== id)); return <><PageTitle eyebrow={favoritesOnly ? 'SAVED / FAVORITES' : 'SAVED / HISTORY'} title={favoritesOnly ? 'Your favorite phrases' : 'Translation history'} description={favoritesOnly ? 'Useful translations you have saved for quick access.' : 'Your previous translations, kept together on this device.'} /><div className="history-toolbar"><div className="search-field"><Search /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search translations" /></div>{!favoritesOnly && <button className="button button-outline" onClick={() => { if (confirm('Clear all translation history?')) setHistory([]) }}><Trash2 size={15} /> Clear history</button>}</div>{entries.length ? <div className="history-list">{entries.map(x => <article className="history-item" key={x.id}><div className="history-meta"><span>{x.from} → {x.to}</span><time>{new Date(x.date).toLocaleDateString()}</time></div><div className="history-text"><p>{x.original}</p><b>{x.translated}</b></div><div className="history-actions"><button className="icon-action" onClick={() => navigator.clipboard?.writeText(x.translated)} title="Copy"><Copy size={16} /></button><AudioButton text={x.translated} /><button className={`icon-action ${favorites.some(f => f.id === x.id) ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(x)} title="Favorite"><Heart size={16} /></button><button className="icon-action" onClick={() => remove(x.id)} title="Delete"><Trash2 size={16} /></button></div></article>)}</div> : <div className="empty-state"><span>{favoritesOnly ? <Heart /> : <Clock3 />}</span><h3>{favoritesOnly ? 'No favorites saved' : 'No translations yet'}</h3><p>{favoritesOnly ? 'Save a phrase from your translation history to find it here.' : 'Your recent translations will appear here when you translate something.'}<br /><Link to="/app/image">Try image translation <ArrowRight size={14} /></Link></p></div>}</> }

export function OfflineManager() { const [downloaded, setDownloaded] = useState(['English']); return <><PageTitle eyebrow="04 / STAY PREPARED" title="Offline languages" description="Manage language resources and keep essential phrases available." /><div className="offline-status"><span className="status-dot" /><div><b>Offline phrasebook available</b><small>Saved phrases on this device can be accessed without a connection.</small></div><WifiOff /></div><div className="panel-heading"><h3>Language packs</h3><span className="muted">DEMO STATUS</span></div><div className="language-pack-list">{languages.slice(0, 7).map((l, i) => <div className="language-pack" key={l}><div className="language-symbol">{l.slice(0, 2).toUpperCase()}</div><div><b>{l}</b><small>{downloaded.includes(l) ? 'Available on this device' : 'Not downloaded'}</small></div>{downloaded.includes(l) ? <button className="button button-outline" onClick={() => setDownloaded(x => x.filter(y => y !== l))}>Remove</button> : <button className="button button-outline" onClick={() => setDownloaded(x => [...x, l])}><Download size={15} /> Download demo</button>}</div>)}</div><Notice>Download buttons currently demonstrate the interface only. Real offline translation needs downloadable on-device language models. Cloud AI, online maps and some speech services still require internet.</Notice></> }

const phrases = [['Medical help', 'I need a doctor.'], ['Medical help', 'Please call an ambulance.'], ['Police', 'Please call the police.'], ['Accident', 'There has been an accident.'], ['Lost documents', 'I have lost my passport.'], ['Help and directions', 'Can you help me?'], ['Help and directions', 'Where is the nearest hospital?']]
export function EmergencyAssistant() { const [category, setCategory] = useState('All'); const categories = ['All', 'Medical help', 'Police', 'Accident', 'Lost documents', 'Help and directions']; return <><PageTitle eyebrow="08 / HELP WHEN IT MATTERS" title="Emergency phrases" description="Important messages, easy to find and easy to show." /><div className="emergency-banner"><ShieldAlert /><div><b>In immediate danger?</b><p>Contact local emergency services directly. Do not rely on this website as a substitute.</p></div></div><LanguageControls /><div className="filter-row emergency-filters">{categories.map(x => <button className={category === x ? 'selected' : ''} onClick={() => setCategory(x)} key={x}>{x}</button>)}</div><div className="phrase-list">{phrases.filter(x => category === 'All' || x[0] === category).map(([cat, phrase], i) => <div className="phrase-card" key={i}><span>{cat}</span><strong>{phrase}</strong><div><AudioButton text={phrase} /><button className="icon-action" onClick={() => navigator.clipboard?.writeText(phrase)}><Copy size={16} /></button></div></div>)}</div><Notice>These are starter English phrases, not verified translations. Add reviewed translations and confirm emergency numbers for each country before publishing.</Notice></> }

export function SettingsPage() { const { source, target, setSource, setTarget } = useApp(); return <><PageTitle eyebrow="PREFERENCES" title="Your travel settings" description="Choose the languages you use most often." /><div className="settings-panel"><h3>Language preferences</h3><p>These choices are shared across image and voice translation.</p><label>Source language<select value={source} onChange={e => setSource(e.target.value)}>{['Auto detect', ...languages].map(x => <option key={x}>{x}</option>)}</select></label><label>Target language<select value={target} onChange={e => setTarget(e.target.value)}>{languages.map(x => <option key={x}>{x}</option>)}</select></label><div className="settings-saved"><Check size={16} /> Preferences save automatically on this device.</div></div><div className="settings-panel"><h3>Privacy and permissions</h3><p>Camera, microphone and location access are requested only when you use a feature that needs them. Manage permissions in your browser settings.</p></div></> }
