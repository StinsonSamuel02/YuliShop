import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { Check } from 'lucide-react'

export function Snackbar({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onClose, 2800)
    return () => window.clearTimeout(timer)
  }, [message, onClose])
  return <AnimatePresence>
    {message && <motion.div className="snackbar" role="status" aria-live="polite" initial={{ opacity: 0, y: 24, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ duration: .22 }}>
      <span className="snackbar__icon"><Check /></span><span>{message}</span><button type="button" onClick={onClose} aria-label="Cerrar notificaci&oacute;n">&times;</button>
    </motion.div>}
  </AnimatePresence>
}
