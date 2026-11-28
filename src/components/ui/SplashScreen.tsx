import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function SplashScreen() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1150)
    return () => window.clearTimeout(timer)
  }, [])
  return <AnimatePresence>
    {visible && <motion.div className="splash-screen" initial={{ opacity: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .45 }} aria-label="Cargando YULISHOP">
      <motion.span className="splash-mark" initial={{ scale: .75, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }}>Y</motion.span>
      <span className="splash-name">YULISHOP</span><span className="splash-caption">UN UNIVERSO PARA TI</span>
      <span className="splash-progress"><i /></span>
    </motion.div>}
  </AnimatePresence>
}
