'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Zap } from 'lucide-react'

export function AnnouncementBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' as const }}
      className="relative z-50 w-full bg-primary text-primary-foreground py-2.5 px-4 text-center text-sm font-medium"
    >
      {/* Subtle shimmer sweep */}
      <motion.div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
          backgroundSize: '200% 100%',
        }}
        animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' as const, repeatDelay: 2 }}
      />

      <Link href="/register" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
        <Zap className="w-3.5 h-3.5 text-accent shrink-0" />
        <span>
          Now in open beta — get <strong>30 free credits</strong> with no credit card.
        </span>
        <span className="hidden sm:inline-flex items-center gap-0.5 font-semibold underline underline-offset-2">
          Start building your pipeline <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </Link>
    </motion.div>
  )
}
