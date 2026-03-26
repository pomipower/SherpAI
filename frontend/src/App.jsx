import { useState } from 'react'
import LandingPage from './LandingPage'
import Chatbot from './Chatbot'

export default function App() {
  const [currentView, setCurrentView] = useState('landing')

  if (currentView === 'chatbot') {
    return <Chatbot onBack={() => setCurrentView('landing')} />
  }

  return <LandingPage onStartTour={() => setCurrentView('chatbot')} />
}
