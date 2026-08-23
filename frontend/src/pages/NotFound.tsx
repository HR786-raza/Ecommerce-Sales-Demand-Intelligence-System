import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, Home } from 'lucide-react'
import { scaleIn } from '../utils/motionVariants'
import { Button } from '../components/ui/Button'

export const NotFound: React.FC = () => {
  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4"
    >
      <div className="w-16 h-16 rounded-3xl bg-accent-danger/10 border border-accent-danger/25 flex items-center justify-center mb-6 shadow-glow-accent text-accent-danger">
        <AlertCircle className="w-8 h-8" />
      </div>

      <h1 className="font-display font-black text-4xl sm:text-5xl text-tx-primary tracking-tight mb-3">
        404 — Page Not Found
      </h1>
      <p className="text-tx-secondary text-sm max-w-md mb-8 leading-relaxed">
        The intelligence dashboard or operational view you requested does not exist or has been moved.
      </p>

      <Link to="/">
        <Button variant="primary" size="md" icon={Home}>
          Return to Overview
        </Button>
      </Link>
    </motion.div>
  )
}

export default NotFound
