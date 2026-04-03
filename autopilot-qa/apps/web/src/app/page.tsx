"use client"

import { motion } from "framer-motion"
import Link from "next/link"

const Zap = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
);
const ArrowRight = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
);
const ShieldCheck = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
);
const Search = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);
const BarChart = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
);

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  }

  const features = [
    {
      title: "SEO Optimization",
      description: "Analyze your meta tags, structured data, and content to rank higher on search engines automatically.",
      icon: <Search className="w-8 h-8 text-primary" />,
    },
    {
      title: "Accessibility",
      description: "Ensure your website meets WCAG standards and is usable by everyone, everywhere.",
      icon: <Search className="w-8 h-8 text-success" />,
    },
    {
      title: "Performance",
      description: "Identify bottlenecks affecting load times, Core Web Vitals, and resource delivery.",
      icon: <Zap className="w-8 h-8 text-warning" />,
    },
    {
      title: "Security",
      description: "Check for missing security headers, mixed content, and vulnerable library versions.",
      icon: <ShieldCheck className="w-8 h-8 text-error" />,
    },
    {
      title: "UX Evaluation",
      description: "Diagnose broken links, mobile responsiveness, and layout shifts that ruin user experience.",
      icon: <BarChart className="w-8 h-8 text-info" />,
    },
    {
      title: "AI Insights",
      description: "Get actionable, step-by-step code suggestions from our powerful Gemini AI integration.",
      icon: <BarChart className="w-8 h-8 text-accent" />,
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <nav className="w-full border-b border-border/50 bg-background/80 backdrop-blur-md fixed top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex z-40 font-semibold text-lg items-center gap-2">
            <div className="w-8 h-8 bg-primary/20 flex items-center justify-center rounded-lg text-primary">
              <Zap className="w-5 h-5 fill-primary" />
            </div>
            AUTOPILOT QA
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
              Log in
            </Link>
            <Link 
              href="/signup" 
              className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
            >
              Start Free Audit
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10" />
        
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8"
          >
            AI-Powered <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Website Auditing</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-muted mb-12 max-w-2xl mx-auto"
          >
            Autopilot QA scans your web pages to uncover critical issues across SEO, accessibility, performance, and security — then uses AI to tell you exactly how to fix them.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link 
              href="/signup" 
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold leading-6 text-white rounded-lg bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
            >
              Start Free Audit
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link 
              href="#features" 
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold leading-6 text-foreground bg-surface border border-border hover:bg-input rounded-lg transition-all"
            >
              Explore Features
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-surface border-y border-border px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Comprehensive Analysis</h2>
            <p className="text-muted max-w-2xl mx-auto text-lg">Leave no stone unturned. Our engine crawls your site to gather detailed metrics across six critical categories.</p>
          </div>
          
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                className="p-8 rounded-2xl bg-background border border-border hover:border-primary/50 transition-colors shadow-sm"
              >
                <div className="mb-6 p-4 rounded-xl bg-surface inline-block">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 relative">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8">Ready to supercharge your web quality?</h2>
          <Link 
            href="/signup" 
            className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white rounded-lg bg-primary hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
          >
            Get Started Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 font-bold mb-4 md:mb-0">
            <Zap className="w-5 h-5 text-primary" />
            AUTOPILOT QA
          </div>
          <p className="text-sm text-muted">© {new Date().getFullYear()} Autopilot QA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
