import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { generateShareCard, copyShareCardImage, shareCardViaNative } from '../../utils/shareCard.js'
import { SITE, lessonPath } from '../../utils/lesson.js'
import { trackShare } from '../../services/analytics.js'
import TikTokCarouselModal from '../ui/TikTokCarouselModal.jsx'
import { ImageIcon, LinkIcon } from '../ui/Icons.jsx'

export default function ShareMenu({ concept, accent, targetRef }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [isTikTokOpen, setIsTikTokOpen] = useState(false)
  const [exportPlatform, setExportPlatform] = useState('tiktok')
  const menuRef = useRef(null)

  const getTarget = () => targetRef?.current || (typeof document !== 'undefined' ? document.getElementById('concept-screen-card') : null)

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleCopy = () => {
    navigator.clipboard.writeText(SITE + lessonPath(concept))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    setOpen(false)
    toast.success('Link copied to clipboard!', { duration: 2500 })
    trackShare({ slug: concept.slug, title: concept.title, platform: 'clipboard', method: 'copy_url' })
  }

  const handleXShare = async () => {
    setSharing(true)
    // 1. Automatically copy the on-screen card image to clipboard
    const imageCopied = await copyShareCardImage(getTarget())
    if (imageCopied) {
      toast.success('Card image copied to clipboard. Ready to paste.', {
        duration: 4000,
      })
    }

    // 2. Short, punchy tweet copy without emojis
    const text = encodeURIComponent(`The Visual Guide to ${concept.title}\n\n${SITE}${lessonPath(concept)}\nvia Learn Blazingly Fast`)
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank')
    trackShare({ slug: concept.slug, title: concept.title, platform: 'x_twitter', method: 'web_intent' })
    setSharing(false)
    setOpen(false)
  }

  const handleCopyImage = async () => {
    setSharing(true)
    const success = await copyShareCardImage(getTarget())
    if (success) {
      toast.success('Card screenshot copied to clipboard', { duration: 3000 })
      trackShare({ slug: concept.slug, title: concept.title, platform: 'clipboard', method: 'copy_image' })
    } else {
      const downloaded = await generateShareCard(getTarget(), concept.slug)
      if (downloaded) {
        toast('Card downloaded as image', { duration: 3000 })
        trackShare({ slug: concept.slug, title: concept.title, platform: 'download', method: 'fallback_download' })
      } else {
        toast.error('Failed to capture card screenshot')
      }
    }
    setSharing(false)
    setOpen(false)
  }

  const handleDownload = async () => {
    setSharing(true)
    const success = await generateShareCard(getTarget(), concept.slug)
    if (success) {
      toast.success('Downloaded card screenshot', { duration: 2500 })
      trackShare({ slug: concept.slug, title: concept.title, platform: 'download', method: 'png_download' })
    } else {
      toast.error('Failed to capture card screenshot')
    }
    setSharing(false)
    setOpen(false)
  }

  const handleNativeShare = async () => {
    setSharing(true)
    const shared = await shareCardViaNative(getTarget(), concept)
    if (shared) {
      trackShare({ slug: concept.slug, title: concept.title, platform: 'native', method: 'web_share_api' })
      setOpen(false)
    } else {
      handleXShare()
    }
    setSharing(false)
  }

  const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-700 hover:bg-surface-600 border border-surface-600 text-gray-200 transition-colors text-xs font-semibold"
      >
        <ShareIcon className="w-3.5 h-3.5" />
        <span>Share</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-60 bg-surface-800 border border-surface-600 rounded-xl shadow-2xl z-50 overflow-hidden py-1"
          >
            {canNativeShare && (
              <button
                onClick={handleNativeShare}
                disabled={sharing}
                className="w-full px-3.5 py-2 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5"
              >
                <ShareIcon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <div className="flex flex-col">
                  <span className="text-gray-200 font-semibold">Share Card...</span>
                  <span className="text-[10px] text-gray-400">Attach card image in apps</span>
                </div>
              </button>
            )}

            <button
              onClick={handleXShare}
              disabled={sharing}
              className={`w-full px-3.5 py-2.5 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 ${canNativeShare ? 'border-t border-surface-700' : ''}`}
            >
              <XIcon className="w-3.5 h-3.5 text-white shrink-0" />
              <div className="flex flex-col">
                <span className="font-semibold text-white">Share on X</span>
                <span className="text-[10px] text-gray-400">Short post + auto-copies card</span>
              </div>
            </button>

            <button
              onClick={() => {
                setOpen(false)
                setExportPlatform('tiktok')
                setIsTikTokOpen(true)
              }}
              disabled={sharing}
              className="w-full px-3.5 py-2.5 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 border-t border-surface-700"
            >
              <TikTokIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white">Export to TikTok / Reels</span>
                  <span className="text-[9px] bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.2 rounded font-mono font-bold">4:5</span>
                </div>
                <span className="text-[10px] text-gray-400">Motion video clip or 7-slide carousel</span>
              </div>
            </button>

            <button
              onClick={() => {
                setOpen(false)
                setExportPlatform('pinterest')
                setIsTikTokOpen(true)
              }}
              disabled={sharing}
              className="w-full px-3.5 py-2.5 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 border-t border-surface-700"
            >
              <PinterestIcon className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white">Export to Pinterest</span>
                  <span className="text-[9px] bg-rose-500/15 text-rose-400 border border-rose-500/30 px-1.5 py-0.2 rounded font-mono font-bold">Pin</span>
                </div>
                <span className="text-[10px] text-gray-400">Card, Carousel ZIP, or Video Pin</span>
              </div>
            </button>

            <button
              onClick={() => {
                setOpen(false)
                setExportPlatform('youtube')
                setIsTikTokOpen(true)
              }}
              disabled={sharing}
              className="w-full px-3.5 py-2.5 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 border-t border-surface-700"
            >
              <YouTubeIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white">Export to YouTube Shorts</span>
                  <span className="text-[9px] bg-red-500/15 text-red-400 border border-red-500/30 px-1.5 py-0.2 rounded font-mono font-bold">9:16</span>
                </div>
                <span className="text-[10px] text-gray-400">Vertical video alone with safe zones</span>
              </div>
            </button>

            <button
              onClick={handleCopyImage}
              disabled={sharing}
              className="w-full px-3.5 py-2 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 border-t border-surface-700"
            >
              <CopyImageIcon className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <div className="flex flex-col">
                <span className="text-gray-200">Copy Card Image</span>
                <span className="text-[10px] text-gray-400">Paste anywhere (Cmd+V)</span>
              </div>
            </button>

            <button
              onClick={handleDownload}
              disabled={sharing}
              className="w-full px-3.5 py-2 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 border-t border-surface-700"
            >
              <ImageIcon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="text-gray-200">Download Card (PNG)</span>
            </button>

            <button
              onClick={handleCopy}
              className="w-full px-3.5 py-2 text-xs font-medium text-left text-gray-200 hover:bg-surface-700 transition-colors flex items-center gap-2.5 border-t border-surface-700"
            >
              <LinkIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-gray-200">Copy Link</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute right-0 -top-8 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded whitespace-nowrap shadow-lg z-50"
          >
            Link copied!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exporter Modal with initialPlatform support */}
      <TikTokCarouselModal
        isOpen={isTikTokOpen}
        onClose={() => setIsTikTokOpen(false)}
        concept={concept}
        accent={accent}
        initialPlatform={exportPlatform}
      />
    </div>
  )
}

function CopyImageIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  )
}

function ShareIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-5.368 3 3 0 000 5.368zm0 9.368a3 3 0 100-5.368 3 3 0 000 5.368z" />
    </svg>
  )
}

function XIcon({ className }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 1200 1227">
      <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z" />
    </svg>
  )
}

function TikTokIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  )
}

function PinterestIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  )
}

function YouTubeIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}
