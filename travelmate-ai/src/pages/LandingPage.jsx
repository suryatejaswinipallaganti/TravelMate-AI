
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Camera,
  Mic2,
  MapPinned,
  ShieldCheck,
  Languages,
  MessageCircle,
  Heart,
  WifiOff
} from 'lucide-react'

const capabilities = [
  ['Translate signs and menus', Camera],
  ['Speak across languages', Mic2],
  ['Discover places nearby', MapPinned],
  ['Keep essential phrases close', ShieldCheck]
]

export default function LandingPage() {
  return (
    <div className="marketing">

      <header className="marketing-header">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <MapPinned size={19}/>
          </span>
          <span>travelmate</span>
        </Link>

        <nav>
          <a href="#features">Product</a>
          <a href="#how">How it works</a>
          <a href="#explore">Explore</a>
        </nav>

        <div className="header-actions">
          
          <Link to="/signin" className="button button-dark">
            Get started <ArrowRight size={16}/>
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span/> A SMARTER WAY TO TRAVEL
          </div>

          <h1>
            The world speaks many languages.
            <em>Travel in all of them.</em>
          </h1>

          <p>
            Translate what you see, communicate with the people you meet
            and find your way around the world.
          </p>

          <div className="hero-actions">
            <Link to="/signin" className="button button-primary">
              Start exploring <ArrowRight size={17}/>
            </Link>

            <a href="#how" className="text-link">
              See how it works <span>↗</span>
            </a>
          </div>

          <div className="hero-footnote">
            <ShieldCheck size={15}/>
            Practical tools for more confident travel
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1300&q=85"
            alt="Warm evening view across a historic city"
          />

          <div className="photo-label">
            <span>01 / EXPLORE WITH CONFIDENCE</span>
            <strong>New places. Fewer barriers.</strong>
          </div>

          <div className="translate-preview">
            <div className="preview-head">
              <span className="preview-dot"/>
              QUICK TRANSLATION
              <span>EN → ES</span>
            </div>

            <p className="preview-original">
              Where is the train station?
            </p>

            <div className="preview-rule"/>

            <p className="preview-translated">
              ¿Dónde está la estación de tren?
            </p>
          </div>
        </div>
      </section>

      <section className="capability-strip">
        {capabilities.map(([label, Icon]) => (
          <div key={label}>
            <Icon size={17}/>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className="section feature-intro" id="features">
        <div className="section-kicker">ONE TRAVEL COMPANION</div>

        <div className="section-heading-row">
          <h2>
            Everything you need to feel at home,
            <em> wherever you go.</em>
          </h2>

          <p>
            Eight thoughtful tools. One place to turn when the unfamiliar
            feels a little too unfamiliar.
          </p>
        </div>

        <div className="marketing-feature-grid">

          <Link to="/app/image" className="marketing-feature large-feature">
            <div className="feature-photo">
              <img
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=85"
                alt="A restaurant meal on a table"
              />
            </div>

            <div className="marketing-feature-copy">
              <span>01 / SEE & UNDERSTAND</span>
              <h3>Make sense of what you see.</h3>
              <p>
                Photograph a menu, sign or document. Get the text extracted
                and translated.
              </p>
              <b>Try image translation <ArrowRight size={15}/></b>
            </div>
          </Link>

          <Link to="/app/voice" className="marketing-feature voice-feature">
            <div className="voice-art">
              <div className="voice-orbit">
                <Mic2 size={34}/>
              </div>

              <div className="sound-wave">
                <i/><i/><i/><i/><i/><i/><i/><i/><i/>
              </div>
            </div>

            <div className="marketing-feature-copy">
              <span>02 / SPEAK & CONNECT</span>
              <h3>Let the conversation flow.</h3>
              <p>
                Speak naturally and see or hear the translation.
              </p>
              <b>Try voice translation <ArrowRight size={15}/></b>
            </div>
          </Link>

          <Link to="/app/guide" className="marketing-feature guide-feature">
            <img
              src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1000&q=85"
              alt="City skyline at golden hour"
            />

            <div className="guide-overlay">
              <span>03 / FIND YOUR WAY</span>
              <h3>Find your next stop.</h3>
              <p>
                Discover attractions, restaurants and places around you.
              </p>
              <b>Explore places <ArrowRight size={15}/></b>
            </div>
          </Link>

          <Link to="/app/chat" className="marketing-feature chat-feature">
            <div className="chat-art">
              <div className="chat-bubble">
                What should I know before visiting Kyoto?
              </div>

              <div className="chat-answer">
                A few local customs can make your visit smoother…
              </div>
            </div>

            <div className="marketing-feature-copy">
              <span>04 / ASK & DISCOVER</span>
              <h3>A little local insight goes a long way.</h3>
              <p>
                Ask travel questions, plan your day and learn about local
                customs.
              </p>
              <b>Ask the assistant <ArrowRight size={15}/></b>
            </div>
          </Link>

        </div>

        <div className="supporting-features">
          <div>
            <Languages/>
            <span>
              <b>Multiple languages</b>
              <small>Keep your language choices close across tools.</small>
            </span>
          </div>

          <div>
            <WifiOff/>
            <span>
              <b>Offline essentials</b>
              <small>Keep selected phrases available without internet.</small>
            </span>
          </div>

          <div>
            <Heart/>
            <span>
              <b>History & favorites</b>
              <small>Return to translations you want to keep.</small>
            </span>
          </div>

          <div>
            <ShieldCheck/>
            <span>
              <b>Emergency phrases</b>
              <small>Find important phrases when it matters.</small>
            </span>
          </div>
        </div>
      </section>

      <section className="how-section" id="how">
        <div className="section-kicker">A SIMPLE WAY TO START</div>

        <h2>
          Three steps. Then <em>you're on your way.</em>
        </h2>

        <div className="steps">
          <div>
            <span>01</span>
            <h3>Choose what you need</h3>
            <p>
              Translate an image, start a conversation or explore a destination.
            </p>
          </div>

          <div>
            <span>02</span>
            <h3>Set your language</h3>
            <p>
              Select the language you understand and the one you need.
            </p>
          </div>

          <div>
            <span>03</span>
            <h3>Keep moving</h3>
            <p>
              Read, listen, communicate and explore with more confidence.
            </p>
          </div>
        </div>
      </section>

      <section className="cta-section" id="explore">
        <div>
          <span className="section-kicker">
            YOUR NEXT JOURNEY STARTS HERE
          </span>

          <h2>Go further. Feel more connected.</h2>

          <p>
            Your next journey should not stop at a language barrier.
          </p>
        </div>

        <Link to="/signin" className="button button-light">
          Get started <ArrowRight size={17}/>
        </Link>
      </section>

      <footer className="marketing-footer">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <MapPinned size={18}/>
          </span>
          <span>travelmate</span>
        </Link>

        <span>Travel anywhere without language barriers.</span>

        <div>
          <a href="#features">Product</a>
          <a href="#how">How it works</a>
          <Link to="/app/emergency">Emergency help</Link>
        </div>

        <small>© {new Date().getFullYear()} TravelMate AI</small>
      </footer>

    </div>
  )
}
