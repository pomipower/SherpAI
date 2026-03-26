import { useState, useRef, useEffect, useCallback } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:8000'

// ── Sentiment Config ───────────────────────────────────────────────────────────
const SENTIMENT_CONFIG = {
    neutral: {
        gradient: 'from-indigo-500 via-violet-500 to-purple-600',
        bgLight: 'from-slate-50 via-indigo-50/40 to-violet-50/30',
        bgDark: 'from-slate-950 via-indigo-950/60 to-violet-950/40',
        orbClass: 'orb-neutral', ringColor: 'bg-indigo-400',
        pillBg: 'bg-indigo-100 dark:bg-indigo-900/40',
        pillText: 'text-indigo-700 dark:text-indigo-300',
        pillDot: 'bg-indigo-500', label: 'Exploring', emoji: '🗺️',
    },
    happy: {
        gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
        bgLight: 'from-slate-50 via-emerald-50/40 to-teal-50/30',
        bgDark: 'from-slate-950 via-emerald-950/60 to-teal-950/40',
        orbClass: 'orb-happy', ringColor: 'bg-emerald-400',
        pillBg: 'bg-emerald-100 dark:bg-emerald-900/40',
        pillText: 'text-emerald-700 dark:text-emerald-300',
        pillDot: 'bg-emerald-500', label: 'Loving it!', emoji: '🌟',
    },
    tired: {
        gradient: 'from-sky-400 via-blue-500 to-indigo-500',
        bgLight: 'from-slate-50 via-sky-50/40 to-blue-50/30',
        bgDark: 'from-slate-950 via-sky-950/60 to-blue-950/40',
        orbClass: 'orb-tired', ringColor: 'bg-sky-400',
        pillBg: 'bg-sky-100 dark:bg-sky-900/40',
        pillText: 'text-sky-700 dark:text-sky-300',
        pillDot: 'bg-sky-500', label: 'Taking a break', emoji: '☕️',
    },
    frustrated: {
        gradient: 'from-orange-400 via-amber-500 to-yellow-500',
        bgLight: 'from-slate-50 via-orange-50/40 to-amber-50/30',
        bgDark: 'from-slate-950 via-orange-950/60 to-amber-950/40',
        orbClass: 'orb-frustrated', ringColor: 'bg-orange-400',
        pillBg: 'bg-orange-100 dark:bg-orange-900/40',
        pillText: 'text-orange-700 dark:text-orange-300',
        pillDot: 'bg-orange-500', label: 'Working on it', emoji: '🤝',
    },
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const IconPlay = ({ cls = 'w-3.5 h-3.5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={cls}>
        <path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.344-5.891a1.5 1.5 0 0 0 0-2.538L6.3 2.84Z" />
    </svg>
)
const IconPause = ({ cls = 'w-3.5 h-3.5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={cls}>
        <path d="M5.75 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75V3.75A.75.75 0 0 0 7.25 3h-1.5ZM12.75 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75V3.75a.75.75 0 0 0-.75-.75h-1.5Z" />
    </svg>
)
const IconStop = ({ cls = 'w-3 h-3' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={cls}>
        <path d="M5.25 3A2.25 2.25 0 0 0 3 5.25v9.5A2.25 2.25 0 0 0 5.25 17h9.5A2.25 2.25 0 0 0 17 14.75v-9.5A2.25 2.25 0 0 0 14.75 3h-9.5Z" />
    </svg>
)
const IconSettings = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
        <path fillRule="evenodd" d="M7.84 1.804A1 1 0 0 1 8.82 1h2.36a1 1 0 0 1 .98.804l.331 1.652a6.993 6.993 0 0 1 1.929 1.115l1.598-.54a1 1 0 0 1 1.186.447l1.18 2.044a1 1 0 0 1-.205 1.251l-1.267 1.113a7.047 7.047 0 0 1 0 2.228l1.267 1.113a1 1 0 0 1 .206 1.25l-1.18 2.045a1 1 0 0 1-1.187.447l-1.598-.54a6.993 6.993 0 0 1-1.929 1.115l-.33 1.652a1 1 0 0 1-.98.804H8.82a1 1 0 0 1-.98-.804l-.331-1.652a6.993 6.993 0 0 1-1.929-1.115l-1.598.54a1 1 0 0 1-1.186-.447l-1.18-2.044a1 1 0 0 1 .205-1.251l1.267-1.114a7.05 7.05 0 0 1 0-2.227L1.821 7.773a1 1 0 0 1-.206-1.25l1.18-2.045a1 1 0 0 1 1.187-.447l1.598.54A6.993 6.993 0 0 1 7.51 3.456l.33-1.652ZM10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" clipRule="evenodd" />
    </svg>
)
const IconReset = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
        <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219Z" clipRule="evenodd" />
    </svg>
)
const IconMic = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10">
        <path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" />
        <path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.751 6.751 0 0 1-6 6.709v2.291h3a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1 0-1.5h3v-2.291a6.751 6.751 0 0 1-6-6.709v-1.5A.75.75 0 0 1 6 10.5Z" />
    </svg>
)
const IconSpin = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-9 h-9 animate-spin" style={{ animationDuration: '2s' }}>
        <path fillRule="evenodd" d="M4.755 10.059a7.5 7.5 0 0 1 12.548-3.364l1.903 1.903h-3.183a.75.75 0 1 0 0 1.5h4.992a.75.75 0 0 0 .75-.75V4.356a.75.75 0 0 0-1.5 0v3.18l-1.9-1.9A9 9 0 0 0 3.306 9.67a.75.75 0 1 0 1.45.388Zm15.408 3.352a.75.75 0 0 0-.919.53 7.5 7.5 0 0 1-12.548 3.364l-1.902-1.903h3.183a.75.75 0 0 0 0-1.5H2.984a.75.75 0 0 0-.75.75v4.992a.75.75 0 0 0 1.5 0v-3.18l1.9 1.9a9 9 0 0 0 15.059-4.035.75.75 0 0 0-.53-.918Z" clipRule="evenodd" />
    </svg>
)
const IconSpeaker = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10">
        <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
        <path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" />
    </svg>
)

// ── Settings Sidebar ───────────────────────────────────────────────────────────
function SettingsSidebar({ isOpen, onClose, darkMode, onToggleDark, volume, onVolumeChange, onReset }) {
    const volPct = Math.round(volume * 100)
    const volIcon = volume === 0 ? '🔇' : volume < 0.4 ? '🔉' : '🔊'

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Panel */}
            <aside
                className={`fixed top-0 right-0 h-full w-72 z-50 flex flex-col shadow-2xl
          bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700/60
          transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                aria-label="Settings panel"
                aria-hidden={!isOpen}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h2 className="font-display font-semibold text-slate-800 dark:text-white text-base">Settings</h2>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xl leading-none"
                        aria-label="Close settings"
                    >×</button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-5 py-6 space-y-7">

                    {/* Appearance */}
                    <section>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Appearance</p>
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                            <div className="flex items-center gap-2.5">
                                <span className="text-lg">{darkMode ? '🌙' : '☀️'}</span>
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Dark Mode</span>
                            </div>
                            {/* Toggle switch — purely CSS driven, no Tailwind dark: needed for the switch itself */}
                            <button
                                id="dark-mode-toggle"
                                type="button"
                                onClick={onToggleDark}
                                role="switch"
                                aria-checked={darkMode}
                                aria-label="Toggle dark mode"
                                style={{
                                    width: 48,
                                    height: 26,
                                    borderRadius: 9999,
                                    border: 'none',
                                    padding: 0,
                                    cursor: 'pointer',
                                    background: darkMode ? '#6366f1' : '#cbd5e1',
                                    transition: 'background 0.3s',
                                    position: 'relative',
                                    flexShrink: 0,
                                    outline: 'none',
                                }}
                            >
                                <span
                                    style={{
                                        display: 'block',
                                        position: 'absolute',
                                        top: 3,
                                        left: darkMode ? 22 : 3,
                                        width: 20,
                                        height: 20,
                                        borderRadius: '50%',
                                        background: 'white',
                                        boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                                        transition: 'left 0.25s cubic-bezier(0.4,0,0.2,1)',
                                    }}
                                />
                            </button>
                        </div>
                    </section>

                    {/* Audio */}
                    <section>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Audio</p>
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <span className="text-lg">{volIcon}</span>
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Volume</span>
                                </div>
                                <span className="text-xs font-mono font-semibold text-indigo-500 dark:text-indigo-400 tabular-nums">
                                    {volPct}%
                                </span>
                            </div>

                            {/* Custom styled range slider */}
                            <div className="relative w-full h-5 flex items-center">
                                <div
                                    className="absolute left-0 right-0 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
                                    style={{ pointerEvents: 'none' }}
                                >
                                    <div
                                        className="h-full rounded-full bg-indigo-500 transition-all duration-100"
                                        style={{ width: `${volPct}%` }}
                                    />
                                </div>
                                <input
                                    id="volume-slider"
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.02"
                                    value={volume}
                                    onChange={e => onVolumeChange(parseFloat(e.target.value))}
                                    className="volume-slider"
                                    style={{ position: 'relative', zIndex: 1 }}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Tour */}
                    <section>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Tour</p>
                        <button
                            id="sidebar-reset-btn"
                            onClick={() => { onReset(); onClose() }}
                            className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/60 text-red-600 dark:text-red-400 transition-colors"
                        >
                            <IconReset />
                            <span className="text-sm font-medium">Reset Tour</span>
                        </button>
                    </section>
                </div>

                <div className="px-5 py-4 text-[10px] text-slate-400 dark:text-slate-600 border-t border-slate-100 dark:border-slate-800">
                    SherpAI v0.1 · Tesseract Hackathon 2026
                </div>
            </aside>
        </>
    )
}

// ── Message Bubble ─────────────────────────────────────────────────────────────
function MessageBubble({ msg, playingMsgId, isPaused, onPlay, onPause, onResume, onStop }) {
    const isUser = msg.role === 'user'
    const isThis = playingMsgId === msg.id
    const paused = isThis && isPaused
    const playing = isThis && !isPaused

    // Show play if: not current OR paused (so user can replay/resume)
    // Show pause only when actively playing this bubble
    // Show stop when this bubble is active (playing or paused)

    return (
        <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            {!isUser && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 flex-shrink-0 shadow-md">S</div>
            )}

            <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[82%]`}>
                {/* Bubble */}
                <div className={`message-bubble ${isUser
                    ? 'bg-indigo-600 text-white rounded-br-[4px]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-bl-[4px]'
                    }`}>
                    {!isUser && (
                        <span className="block text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider mb-1">SherpAI</span>
                    )}
                    <p className="text-[14px] leading-relaxed">{msg.text}</p>
                    <span className="block text-right text-[10px] mt-1.5 opacity-50">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>

                {/* Speech Controls — AI only */}
                {!isUser && (
                    <div className="flex items-center gap-1.5 mt-1.5 ml-1">

                        {/* Play button — shown when stopped or paused */}
                        {!playing && (
                            <button
                                onClick={() => paused ? onResume(msg.id) : onPlay(msg.text, msg.id)}
                                title={paused ? 'Resume' : isThis ? 'Replay' : 'Play'}
                                aria-label={paused ? 'Resume speech' : 'Play speech'}
                                className={`flex items-center justify-center w-7 h-7 rounded-full transition-all
                  ${paused
                                        ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/70'
                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 hover:text-indigo-600 dark:hover:text-indigo-300'
                                    }`}
                            >
                                <IconPlay cls="w-3 h-3" />
                            </button>
                        )}

                        {/* Pause button — shown when actively playing */}
                        {playing && (
                            <button
                                onClick={onPause}
                                title="Pause"
                                aria-label="Pause speech"
                                className="flex items-center justify-center w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-900 transition-all"
                            >
                                <IconPause cls="w-3 h-3" />
                            </button>
                        )}

                        {/* Stop button — shown whenever this bubble is active */}
                        {isThis && (
                            <button
                                onClick={onStop}
                                title="Stop"
                                aria-label="Stop speech"
                                className="flex items-center justify-center w-7 h-7 rounded-full bg-red-50 dark:bg-red-950/40 text-red-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/70 dark:hover:text-red-300 transition-all"
                            >
                                <IconStop cls="w-2.5 h-2.5" />
                            </button>
                        )}

                        {/* Status label */}
                        {playing && (
                            <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-medium flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                Playing
                            </span>
                        )}
                        {paused && (
                            <span className="text-[10px] text-amber-500 dark:text-amber-400 font-medium">Paused</span>
                        )}
                    </div>
                )}
            </div>

            {isUser && (
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 text-xs font-bold ml-2 mt-1 flex-shrink-0">U</div>
            )}
        </div>
    )
}

// ── Reroute Banner ─────────────────────────────────────────────────────────────
function RerouteBanner({ onDismiss }) {
    return (
        <div className="animate-slide-up mx-0 mb-4 rounded-2xl overflow-hidden shadow-lg border border-sky-200 dark:border-sky-800">
            <div className="bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-3 flex items-center gap-3">
                <span className="text-2xl">☕️</span>
                <div>
                    <p className="text-white font-semibold text-sm">Tour Paused — Rest Stop Found!</p>
                    <p className="text-sky-100 text-xs">The Goodluck Café · 50m East · Air-conditioned</p>
                </div>
                <button
                    id="dismiss-reroute-btn"
                    onClick={onDismiss}
                    className="ml-auto text-white/70 hover:text-white transition-colors text-xl leading-none"
                    aria-label="Dismiss"
                >×</button>
            </div>
            <div className="bg-white dark:bg-slate-800 px-5 py-2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span>⏱ ~1 min walk</span><span>·</span>
                <span>❄️ Air-conditioned</span><span>·</span>
                <span>☕ Cold coffee</span>
            </div>
        </div>
    )
}

// ── Main App ───────────────────────────────────────────────────────────────────
export default function App() {
    const [darkMode, setDarkMode] = useState(false)
    const [volume, setVolume] = useState(0.9)
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [playingMsgId, setPlayingMsgId] = useState(null)
    const [isPaused, setIsPaused] = useState(false)
    const [messages, setMessages] = useState([{
        id: 'welcome', role: 'ai',
        text: "Namaste! 🙏 I'm SherpAI, your personal tour guide at Shaniwar Wada. Tap the mic and ask me anything — from the fort's history to the best chai nearby!",
        timestamp: new Date().toISOString(),
    }])
    const [appStatus, setAppStatus] = useState('idle')
    const [transcript, setTranscript] = useState('')
    const [sentiment, setSentiment] = useState('neutral')
    const [showReroute, setShowReroute] = useState(false)
    const [error, setError] = useState(null)

    const recognitionRef = useRef(null)
    const messagesEndRef = useRef(null)
    const utteranceRef = useRef(null)   // current SpeechSynthesisUtterance
    const volumeRef = useRef(volume)
    const isPausedRef = useRef(false)
    const pauseWorkaroundRef = useRef(null)
    // For live volume: remember what's currently playing so we can restart it
    const currentPlayRef = useRef(null)  // { text, msgId }

    // ── Dark mode: toggle class on <html> so Tailwind dark: variants work everywhere
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [darkMode])

    // Keep volume ref in sync
    useEffect(() => {
        volumeRef.current = volume
        // Update volume of current utterance if one is playing
        if (utteranceRef.current) {
            utteranceRef.current.volume = volume
        }
    }, [volume])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Pre-load voices
    useEffect(() => {
        if (window.speechSynthesis) {
            window.speechSynthesis.getVoices()
            window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
        }
    }, [])

    // ── Build Utterance ─────────────────────────────────────────────────────────
    const buildUtterance = useCallback((text, onEnd) => {
        const utt = new SpeechSynthesisUtterance(text)
        utt.rate = 0.95
        utt.pitch = 1.05
        utt.volume = volumeRef.current
        const voices = window.speechSynthesis?.getVoices() || []
        const pick = voices.find(v =>
            ['Samantha', 'Google UK English Female', 'Karen'].some(n => v.name.includes(n)) ||
            (v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
        ) || voices.find(v => v.lang.startsWith('en'))
        if (pick) utt.voice = pick
        utt.onend = onEnd
        utt.onerror = (e) => { if (e.error !== 'interrupted') onEnd() }
        return utt
    }, [])

    // ── Stop Speech ─────────────────────────────────────────────────────────────
    const stopSpeech = useCallback(() => {
        if (pauseWorkaroundRef.current) {
            clearInterval(pauseWorkaroundRef.current)
            pauseWorkaroundRef.current = null
        }
        window.speechSynthesis?.cancel()
        utteranceRef.current = null
        isPausedRef.current = false
        currentPlayRef.current = null
        setPlayingMsgId(null)
        setIsPaused(false)
        setAppStatus('idle')   // ← fix: unlock mic after stopping
    }, [])

    // ── Play Message ────────────────────────────────────────────────────────────
    const playMessage = useCallback((text, msgId) => {
        if (!window.speechSynthesis) return

        if (pauseWorkaroundRef.current) {
            clearInterval(pauseWorkaroundRef.current)
            pauseWorkaroundRef.current = null
        }
        window.speechSynthesis.cancel()
        isPausedRef.current = false

        currentPlayRef.current = { text, msgId }  // ← track for live volume restart

        const utt = buildUtterance(text, () => {
            if (pauseWorkaroundRef.current) {
                clearInterval(pauseWorkaroundRef.current)
                pauseWorkaroundRef.current = null
            }
            utteranceRef.current = null
            isPausedRef.current = false
            currentPlayRef.current = null
            setPlayingMsgId(null)
            setIsPaused(false)
            setAppStatus('idle')
        })

        utteranceRef.current = utt
        setPlayingMsgId(msgId)
        setIsPaused(false)

        setTimeout(() => {
            window.speechSynthesis.speak(utt)
        }, 50)
    }, [buildUtterance])

    // ── Pause ───────────────────────────────────────────────────────────────────
    const pauseSpeech = useCallback(() => {
        if (!window.speechSynthesis?.speaking) return
        window.speechSynthesis.pause()
        isPausedRef.current = true
        setIsPaused(true)
        setAppStatus('idle') // unlock mic while paused

        // Chrome auto-resumes after ~10s regardless. Poll every 500ms: when
        // Chrome resumes on its own, flip our state back to "playing" so the
        // Pause button reappears and the user can pause again.
        if (pauseWorkaroundRef.current) clearInterval(pauseWorkaroundRef.current)
        pauseWorkaroundRef.current = setInterval(() => {
            const ss = window.speechSynthesis
            if (!ss) { clearInterval(pauseWorkaroundRef.current); return }

            if (!ss.speaking && !ss.paused) {
                // Speech finished naturally while paused (Chrome cancelled it)
                clearInterval(pauseWorkaroundRef.current)
                pauseWorkaroundRef.current = null
                isPausedRef.current = false
                currentPlayRef.current = null
                utteranceRef.current = null
                setIsPaused(false)
                setPlayingMsgId(null)
                setAppStatus('idle')
                return
            }

            // Chrome auto-resumed (ss.speaking && !ss.paused && we think we're paused)
            if (ss.speaking && !ss.paused && isPausedRef.current) {
                clearInterval(pauseWorkaroundRef.current)
                pauseWorkaroundRef.current = null
                isPausedRef.current = false
                setIsPaused(false)
                setAppStatus('speaking')
            }
        }, 500)
    }, [])

    // ── Resume ───────────────────────────────────────────────────────────────────
    const resumeSpeech = useCallback(() => {
        if (pauseWorkaroundRef.current) {
            clearInterval(pauseWorkaroundRef.current)
            pauseWorkaroundRef.current = null
        }
        if (window.speechSynthesis?.paused) {
            window.speechSynthesis.resume()
        }
        isPausedRef.current = false
        setIsPaused(false)
        setAppStatus('speaking')
    }, [])

    // ── Backend ──────────────────────────────────────────────────────────────────
    const sendToBackend = useCallback(async (text) => {
        if (!text.trim()) return
        stopSpeech()
        setAppStatus('thinking')
        setError(null)
        const userMsg = { id: `u-${Date.now()}`, role: 'user', text, timestamp: new Date().toISOString() }
        setMessages(prev => [...prev, userMsg])
        try {
            const { data } = await axios.post(`${API_BASE}/chat`, { user_text: text })
            const { sentiment: s, response_text, ui_action } = data
            setSentiment(s)
            if (ui_action === 'reroute_to_rest') setShowReroute(true)
            const aiId = `ai-${Date.now()}`
            setMessages(prev => [...prev, { id: aiId, role: 'ai', text: response_text, timestamp: new Date().toISOString() }])
            setAppStatus('speaking')
            playMessage(response_text, aiId)
        } catch (err) {
            console.error(err)
            setError('Could not reach SherpAI backend. Is the server running on port 8000?')
            setAppStatus('idle')
        }
    }, [stopSpeech, playMessage])

    // ── Speech Recognition ───────────────────────────────────────────────────────
    const startListening = useCallback(() => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SR) { setError('Speech recognition not supported. Use Chrome.'); return }
        stopSpeech()
        setTranscript('')
        setAppStatus('listening')
        const rec = new SR()
        rec.lang = 'en-IN'; rec.interimResults = true; rec.maxAlternatives = 1
        rec._lastFinal = ''
        recognitionRef.current = rec
        rec.onresult = e => {
            let out = ''
            for (let i = e.resultIndex; i < e.results.length; i++) out += e.results[i][0].transcript
            setTranscript(out)
            rec._lastFinal = out
        }
        rec.onend = () => {
            const ft = recognitionRef.current?._lastFinal || ''
            recognitionRef.current = null
            if (ft.trim()) sendToBackend(ft)
            else setAppStatus('idle')
        }
        rec.onerror = e => { console.log('SR error:', e.error); setAppStatus('idle') }
        rec.start()
    }, [stopSpeech, sendToBackend])

    const stopListening = useCallback(() => recognitionRef.current?.stop(), [])

    const handleMicClick = () => {
        if (appStatus === 'listening') stopListening()
        else if (appStatus === 'idle') startListening()
    }

    const handleReset = async () => {
        try { await axios.post(`${API_BASE}/reset`) } catch (_) { }
        stopSpeech()
        setSentiment('neutral'); setShowReroute(false); setTranscript('')
        setAppStatus('idle'); setError(null)
        setMessages([{ id: 'welcome-reset', role: 'ai', text: "Tour reset! Ready for a fresh adventure. Tap the mic to begin 🏰", timestamp: new Date().toISOString() }])
    }

    const handleVolumeChange = useCallback((val) => {
        setVolume(val)
        volumeRef.current = val
        // Web Speech API: utterance.volume is read-only once speaking.
        // Real-time fix: restart the current speech at the new volume.
        if (currentPlayRef.current && window.speechSynthesis?.speaking && !isPausedRef.current) {
            const { text, msgId } = currentPlayRef.current
            playMessage(text, msgId)
        }
    }, [playMessage])

    // ── Derived ──────────────────────────────────────────────────────────────────
    const isListening = appStatus === 'listening'
    const isThinking = appStatus === 'thinking'
    const isSpeaking = appStatus === 'speaking'
    const isActive = isListening || isThinking || isSpeaking
    const sc = SENTIMENT_CONFIG[sentiment] || SENTIMENT_CONFIG.neutral
    const orbLabel = isListening ? 'Listening...' : isThinking ? 'Thinking...' : isSpeaking ? 'Speaking...' : 'Tap to speak'
    const OrbIcon = isThinking ? IconSpin : isSpeaking ? IconSpeaker : IconMic

    return (
        // No 'dark' class here — we manage it on <html> via useEffect
        <div className={`min-h-screen transition-all duration-1000 flex flex-col bg-gradient-to-br ${darkMode ? sc.bgDark : sc.bgLight}`}>
            <SettingsSidebar
                isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)}
                darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)}
                volume={volume} onVolumeChange={handleVolumeChange}
                onReset={handleReset}
            />

            {/* Header */}
            <header className="w-full px-6 py-4 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-white/60 dark:border-slate-700/60">
                <div className="max-w-xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${sc.gradient} flex items-center justify-center text-white font-display font-bold text-lg shadow-lg transition-all duration-700`}>S</div>
                        <div>
                            <h1 className="font-display font-bold text-slate-800 dark:text-white text-lg leading-none">SherpAI</h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-none mt-0.5">📍 Shaniwar Wada, Pune</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`status-pill ${sc.pillBg} ${sc.pillText} transition-all duration-700`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sc.pillDot}`} />
                            {sc.emoji} {sc.label}
                        </span>
                        <button
                            id="settings-btn"
                            onClick={() => setSidebarOpen(true)}
                            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors"
                            aria-label="Open settings"
                        ><IconSettings /></button>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="flex-1 flex flex-col max-w-xl w-full mx-auto px-4 pt-6 pb-4 overflow-hidden">
                {showReroute && <RerouteBanner onDismiss={() => setShowReroute(false)} />}

                {/* Chat */}
                <section className="flex-1 overflow-y-auto pr-1 mb-5" aria-label="Conversation" role="log">
                    {messages.map(msg => (
                        <MessageBubble
                            key={msg.id} msg={msg}
                            playingMsgId={playingMsgId} isPaused={isPaused}
                            onPlay={playMessage}
                            onPause={pauseSpeech}
                            onResume={resumeSpeech}
                            onStop={stopSpeech}
                        />
                    ))}
                    {isThinking && (
                        <div className="flex items-center gap-2 mb-3 animate-fade-in">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">S</div>
                            <div className="message-bubble bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-bl-[4px] flex items-center gap-1.5 py-3">
                                {[0, 150, 300].map(d => (
                                    <span key={d} className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                                ))}
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </section>

                {/* Transcript */}
                {(isListening || transcript) && (
                    <div className="mb-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 rounded-2xl px-4 py-3 animate-fade-in shadow-sm">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-indigo-500 dark:text-indigo-400 mb-1">
                            {isListening ? '🔴 Listening' : '✓ Heard'}
                        </p>
                        <p className="text-slate-700 dark:text-slate-300 text-sm italic min-h-[1.25rem]">
                            {transcript || (isListening ? 'Speak now...' : '')}
                        </p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="mb-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-2xl px-4 py-3 animate-fade-in">
                        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                    </div>
                )}

                {/* Orb */}
                <div className="flex flex-col items-center gap-4 pb-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide">{orbLabel}</p>
                    <div className="relative flex items-center justify-center">
                        {isActive && <>
                            <span className={`absolute w-28 h-28 rounded-full ${sc.ringColor} opacity-30 listen-ring`} />
                            <span className={`absolute w-28 h-28 rounded-full ${sc.ringColor} opacity-20 listen-ring-2`} />
                        </>}
                        <button
                            id="mic-orb-btn"
                            onClick={handleMicClick}
                            disabled={isThinking || isSpeaking}
                            className={`relative w-24 h-24 rounded-full bg-gradient-to-br ${sc.gradient} text-white shadow-2xl
                flex items-center justify-center transition-all duration-700 ${sc.orbClass}
                ${isListening ? 'scale-110' : 'hover:scale-105 active:scale-95'}
                ${(isThinking || isSpeaking) ? 'opacity-90 cursor-not-allowed' : 'cursor-pointer'}
                focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300`}
                            aria-label={isListening ? 'Tap to stop listening' : 'Tap to start speaking'}
                            aria-pressed={isListening}
                        >
                            <OrbIcon />
                        </button>
                    </div>

                    {/* Quick Chips */}
                    {appStatus === 'idle' && messages.length <= 1 && (
                        <div className="flex flex-wrap justify-center gap-2 mt-2 animate-fade-in">
                            {[
                                { id: 'chip-fort', label: '🏰 Tell me about this fort' },
                                { id: 'chip-cafe', label: '☕ Any cafes nearby?' },
                                { id: 'chip-haunted', label: '👻 Is it haunted?' },
                            ].map(c => (
                                <button
                                    key={c.id} id={c.id}
                                    onClick={() => sendToBackend(c.label.replace(/^\S+ /, ''))}
                                    className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-white dark:hover:bg-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all shadow-sm"
                                >{c.label}</button>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <footer className="text-center pb-4 text-[10px] text-slate-400 dark:text-slate-600">
                Built with ❤️ for Tesseract Hackathon · Powered by Gemini 2 Flash Lite
            </footer>
        </div>
    )
}
