import { useState } from 'react'
import { MapPin, Mountain, ChevronRight, Star, Compass, Globe, Users, Sparkles } from 'lucide-react'

// ── Data ───────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  {
    id: 'city',
    label: '🏙️ Iconic City Tours',
    destinations: [
      {
        id: 'pune',
        name: 'Pune',
        tagline: 'The Oxford of the East',
        image: 'https://images.unsplash.com/photo-1713761525604-45384322feae?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8cHVuZSUyMGNpdHl8ZW58MHx8MHx8fDA%3D',
        isCity: true,
        subCards: [
          {
            id: 'shaniwar-wada',
            name: 'Shaniwar Wada',
            desc: 'Explore the historic seat of the Peshwa Empire.',
            image: 'https://images.unsplash.com/photo-1760034588108-987757454c18?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            live: true,
          },
          {
            id: 'sinhgad-fort',
            name: 'Sinhgad Fort',
            desc: 'Trek through history on this formidable hill fort.',
            image: 'https://images.unsplash.com/photo-1572782252655-9c8771392601?q=80&w=622&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            live: true,
            externalUrl: 'https://sherpa.bitchin.shop/',
          },
          {
            id: 'pataleshwar',
            name: 'Pataleshwar Caves',
            desc: 'Ancient rock-cut architecture from the 8th century.',
            image: 'https://plus.unsplash.com/premium_photo-1697730378543-704e6adb5285?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            live: false,
          },
          {
            id: 'foodie',
            name: 'Foodie Locations',
            desc: "Taste the very best of Pune's iconic cuisine.",
            image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80',
            live: false,
          },
          {
            id: 'cinephile',
            name: 'Cinephile Tour',
            desc: 'Historic theaters and beloved local plays.',
            image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=80',
            live: false,
          },
        ],
      },
      {
        id: 'mumbai',
        name: 'Mumbai',
        tagline: 'City of Dreams',
        image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80',
        live: false,
      },
      {
        id: 'delhi',
        name: 'Delhi',
        tagline: 'Heart of India',
        image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80',
        live: false,
      },
      {
        id: 'agra',
        name: 'Agra',
        tagline: 'Home of the Taj Mahal',
        image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&q=80',
        live: false,
      },
    ],
  },
  {
    id: 'scenic',
    label: '🏔️ Scenic & Nature Tours',
    destinations: [
      { id: 'hampi', name: 'Hampi', tagline: 'Ancient ruins amid boulders', image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=600&q=80', live: false },
      { id: 'manali', name: 'Manali', tagline: 'Snow-capped Himalayan paradise', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=80', live: false },
      { id: 'shimla', name: 'Shimla', tagline: 'Queen of Hill Stations', image: 'https://plus.unsplash.com/premium_photo-1697729733902-f8c92710db07?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', live: false },
    ],
  },
  {
    id: 'beaches',
    label: '🏖️ Beaches & Backwaters',
    destinations: [
      { id: 'alibaug', name: 'Alibaug', tagline: "Maharashtra's coastal gem", image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', live: false },
      { id: 'alleppey', name: 'Alleppey', tagline: 'Venice of the East', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80', live: false },
    ],
  },
  {
    id: 'spiritual',
    label: '🕌 Cultural & Spiritual',
    destinations: [
      { id: 'varanasi', name: 'Varanasi', tagline: 'Eternal city on the Ganges', image: 'https://images.unsplash.com/photo-1627894483216-2138af692e32?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', live: false },
      { id: 'kedarnath', name: 'Kedarnath', tagline: 'Sacred Himalayan shrine', image: 'https://images.unsplash.com/photo-1712733900711-d0b929d0d7cc?q=80&w=677&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', live: false },
      { id: 'ayodhya', name: 'Ayodhya', tagline: 'Birthplace of Lord Ram', image: 'https://plus.unsplash.com/premium_photo-1697730334768-6e65fa8fded0?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', live: false },
    ],
  },
]

const NAV_LINKS = ['Tours', 'Explore', 'About', 'Login', 'Sign Up']
const STATS = [
  { icon: Globe, value: '50+', label: 'Destinations' },
  { icon: Users, value: '10K+', label: 'Explorers' },
  { icon: Star, value: '4.9', label: 'Average Rating' },
  { icon: Compass, value: '24/7', label: 'AI Guidance' },
]

// ── Sub-card (inside Pune) ────────────────────────────────────────────────────
function SubCard({ card, onStartTour }) {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
      <div className="relative h-40 overflow-hidden">
        <img src={card.image} alt={card.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        {card.live && (
          <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Live
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h4 className="font-display font-bold text-slate-800 text-base mb-1">{card.name}</h4>
        <p className="text-slate-500 text-xs leading-relaxed flex-1">{card.desc}</p>
        <button
          onClick={card.live ? (card.externalUrl ? () => window.open(card.externalUrl, '_blank', 'noopener,noreferrer') : onStartTour) : undefined}
          disabled={!card.live}
          className={`mt-3 w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${card.live
            ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5 active:scale-95'
            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
        >
          {card.live ? '✨ Start Experience' : 'Coming Soon'}
        </button>
      </div>
    </div>
  )
}

// ── Destination Card (city/region level) ─────────────────────────────────────
function DestCard({ dest, onSelect, onStartTour }) {
  return (
    <div
      onClick={() => dest.isCity ? onSelect(dest.id) : undefined}
      className={`group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col ${dest.isCity ? 'cursor-pointer' : ''}`}
    >
      <div className="relative h-44 overflow-hidden">
        <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        {!dest.live && !dest.isCity && (
          <span className="absolute top-3 right-3 bg-white/90 text-slate-600 text-[10px] font-semibold px-2.5 py-1 rounded-full">Coming Soon</span>
        )}
        {dest.isCity && (
          <span className="absolute top-3 right-3 bg-indigo-500 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
            Explore <ChevronRight className="w-3 h-3" />
          </span>
        )}
        <div className="absolute bottom-3 left-4">
          <h3 className="text-white font-display font-bold text-xl leading-tight drop-shadow">{dest.name}</h3>
          <p className="text-white/80 text-xs mt-0.5">{dest.tagline}</p>
        </div>
      </div>
      <div className="p-4">
        <button
          onClick={e => { e.stopPropagation(); dest.isCity ? onSelect(dest.id) : undefined }}
          disabled={!dest.isCity && !dest.live}
          className={`w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${dest.isCity
            ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5 active:scale-95'
            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
        >
          {dest.isCity ? 'View Tours →' : 'Coming Soon'}
        </button>
      </div>
    </div>
  )
}

// ── Landing Page ───────────────────────────────────────────────────────────────
export default function LandingPage({ onStartTour }) {
  const [activeCatId, setActiveCatId] = useState('city')
  const [activeCityId, setActiveCityId] = useState(null)

  const activeCat = CATEGORIES.find(c => c.id === activeCatId)
  const activeCity = activeCityId ? activeCat?.destinations.find(d => d.id === activeCityId) : null

  const handleCatChange = (id) => { setActiveCatId(id); setActiveCityId(null) }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">

      {/* ── NAV ─────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
              <Mountain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-slate-800 text-xl tracking-tight">SherpAI</span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link, i) => (
              <button
                key={link}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${i >= NAV_LINKS.length - 2
                  ? i === NAV_LINKS.length - 1
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:shadow-md hover:shadow-indigo-200 hover:-translate-y-0.5'
                    : 'border border-indigo-300 text-indigo-600 hover:bg-indigo-50'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'
                  }`}
              >
                {link}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-white">
        {/* Background blur blobs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-400/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-purple-400/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-300/20 rounded-full blur-2xl" />

        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span>Powered by Gemini AI</span>
            </div>
            <h1 className="font-display font-extrabold text-4xl md:text-5xl lg:text-6xl leading-tight mb-6">
              Your Personal<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300">AI Tour Guide</span><br />
              to the World.
            </h1>
            <p className="text-indigo-100 text-lg leading-relaxed mb-8 max-w-md">
              Explore iconic destinations with an empathetic AI companion that speaks, listens, and adapts to you — from ancient forts to hidden cafés.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={onStartTour}
                className="group flex items-center gap-2 px-8 py-4 bg-white text-indigo-600 font-bold rounded-2xl hover:shadow-2xl hover:shadow-white/20 hover:-translate-y-1 transition-all duration-300 text-base"
              >
                Start Exploring
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-2xl hover:bg-white/10 transition-all duration-300 text-base">
                Watch Demo
              </button>
            </div>
          </div>

          {/* Hero image collage */}
          <div className="hidden md:grid grid-cols-2 gap-3 relative items-start">
            {[
              'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&q=80',
              'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&q=80',
              'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80',
              'https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
            ].map((src, i) => (
              <div key={i} className={`rounded-2xl overflow-hidden shadow-2xl ${i === 1 ? 'mt-8' : ''} ${i === 3 ? 'mt-4' : ''}`}>
                <img src={src} alt={`Travel destination ${i + 1}`} className="w-full h-36 object-cover hover:scale-105 transition-transform duration-700" loading="lazy" />
              </div>
            ))}
            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 bg-white text-slate-800 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2.5">
              <span className="text-2xl">🎙️</span>
              <div>
                <p className="text-xs font-bold text-slate-800">Voice Powered</p>
                <p className="text-[10px] text-slate-500">Just speak naturally</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative bg-white/10 backdrop-blur-sm border-t border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-display font-bold text-white text-lg leading-none">{value}</p>
                  <p className="text-indigo-200 text-xs mt-0.5">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TOURS SECTION ───────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="mb-10">
          <p className="text-indigo-500 font-semibold text-sm uppercase tracking-widest mb-2">Destinations</p>
          <h2 className="font-display font-extrabold text-slate-800 text-3xl md:text-4xl mb-4">
            Where do you want to explore?
          </h2>
          <p className="text-slate-500 max-w-xl">
            Pick a category and dive deep into curated tours — from ancient forts to pristine beaches.
          </p>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCatChange(cat.id)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeCatId === cat.id
                ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Breadcrumb when inside a city */}
        {activeCity && (
          <div className="flex items-center gap-2 mb-6 text-sm">
            <button onClick={() => setActiveCityId(null)} className="text-indigo-500 hover:text-indigo-700 font-medium hover:underline transition-colors">
              {activeCat.label}
            </button>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="text-slate-700 font-semibold">{activeCity.name}</span>
          </div>
        )}

        {/* Grid */}
        {!activeCity ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {activeCat?.destinations.map(dest => (
              <DestCard
                key={dest.id} dest={dest}
                onSelect={setActiveCityId}
                onStartTour={onStartTour}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {activeCity.subCards?.map(card => (
              <SubCard key={card.id} card={card} onStartTour={onStartTour} />
            ))}
          </div>
        )}
      </section>

      {/* ── CTA STRIP ───────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-indigo-600 to-violet-600 py-14">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-display font-extrabold text-white text-3xl md:text-4xl mb-4">
            Ready to start your journey?
          </h2>
          <p className="text-indigo-200 mb-8 text-lg">
            Launch SherpAI at Shaniwar Wada — your AI guide is waiting.
          </p>
          <button
            onClick={onStartTour}
            className="group inline-flex items-center gap-2 px-10 py-4 bg-white text-indigo-600 font-bold rounded-2xl text-lg hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1 transition-all duration-300"
          >
            Begin Tour Now
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Mountain className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-white text-base">SherpAI</span>
          </div>
          <p className="text-sm text-center">Built with ❤️ for Tesseract Hackathon 2026 · Powered by Gemini AI</p>
          <div className="flex items-center gap-1 text-sm">
            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
            <span>COEP Technological University, Pune</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
