'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Home, Search, AlertCircle, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#080810] text-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-1000" />
      
      <div className="max-w-md w-full text-center space-y-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center text-indigo-400 mx-auto shadow-2xl">
             <AlertCircle className="w-12 h-12" />
          </div>
          <h1 className="text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/20">404</h1>
          <h2 className="text-2xl font-bold italic tracking-wider uppercase opacity-80">Page Lost in Orbit</h2>
          <p className="text-[#64748b] font-medium leading-relaxed max-w-[280px] mx-auto">
            The resource you are looking for has been moved or deleted from the audit registry.
          </p>
        </motion.div>

        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2 }}
           className="flex flex-col gap-4"
        >
          <Link 
            href="/dashboard"
            className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/20 hover:scale-[1.02] transition-all"
          >
            <Home className="w-4 h-4" /> Return to Dashboard
          </Link>
          <button 
            onClick={() => window.history.back()}
            className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </motion.div>

        <div className="pt-12 flex justify-center gap-8 text-[#64748b]">
           <div className="flex flex-col items-center gap-1 group cursor-help">
              <div className="w-8 h-1 bg-indigo-500 rounded-full transition-all group-hover:w-12" />
              <p className="text-[10px] font-black uppercase tracking-widest">Active Core</p>
           </div>
           <div className="flex flex-col items-center gap-1 group cursor-help">
              <div className="w-8 h-1 bg-green-500 rounded-full transition-all group-hover:w-12" />
              <p className="text-[10px] font-black uppercase tracking-widest">Systems Online</p>
           </div>
        </div>
      </div>
    </div>
  )
}
