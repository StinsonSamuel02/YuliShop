import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function SplashScreen() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1150)
    return () => window.clearTimeout(timer)
  }, [])
  return <AnimatePresence>
    {visible && <motion.div className="splash-screen" initial={{ opacity: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .45 }} aria-label="Cargando TiendaOnlineHLG">
      <motion.span className="splash-mark" initial={{ scale: .75, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8.5h14l-1.25 11h-11.5L5 8.5Z" /><path d="M8.5 8.5V6.75a3.5 3.5 0 0 1 7 0V8.5" /><path d="M9.5 12.5h5M12 12.5v3.25" /><path d="M18 3.5v3M16.5 5h3" /></svg></motion.span>
      <span className="splash-name">TiendaOnlineHLG</span><span className="splash-caption">UN UNIVERSO PARA TI</span>
      <span className="splash-progress"><i /></span>
    </motion.div>}
  </AnimatePresence>
}
