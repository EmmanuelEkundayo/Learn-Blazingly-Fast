import { useRef, useState } from 'react'
import { useNotesStore } from '../../store/notesStore.js'
import { SectionLabel } from './atoms.jsx'

export default function PersonalNotes({ slug, kind = 'concept' }) {
  const note = useNotesStore(s => s.getNote(slug))
  const saveNote = useNotesStore(s => s.saveNote)
  const deleteNote = useNotesStore(s => s.deleteNote)
  
  const [isEditing, setIsEditing] = useState(note !== '')
  const [text, setText] = useState(note)
  const [showConfirm, setShowConfirm] = useState(false)
  const [savedStatus, setSavedStatus] = useState(false)
  const saveTimeout = useRef(null)

  const handleTextChange = (e) => {
    const newText = e.target.value
    if (newText.length > 5000) return
    setText(newText)
    
    // Auto-save debounce
    if (saveTimeout.current) clearTimeout(saveTimeout.current)
    saveTimeout.current = setTimeout(() => {
      saveNote(slug, newText)
      setSavedStatus(true)
      setTimeout(() => setSavedStatus(false), 1500)
    }, 500)
  }

  const handleDelete = () => {
    deleteNote(slug)
    setText('')
    setIsEditing(false)
    setShowConfirm(false)
  }

  if (!isEditing && !note) {
    return (
      <section className="mb-8">
        <button 
          onClick={() => setIsEditing(true)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-300 transition-colors bg-surface-800 border border-surface-600 px-4 py-3 rounded-xl w-full"
        >
          <span className="text-lg">✎</span>
          <span>+ Add a personal note for this {kind}...</span>
        </button>
      </section>
    )
  }

  return (
    <section className="bg-surface-800 border border-surface-600 rounded-xl p-5 mb-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SectionLabel className="mb-0">My Notes</SectionLabel>
          {savedStatus && <span className="text-[10px] text-green-500 font-bold animate-pulse">SAVED ✓</span>}
        </div>
        <div className="flex items-center gap-3">
           {!isEditing && (
             <button onClick={() => setIsEditing(true)} className="text-xs text-blue-400 hover:underline">Edit</button>
           )}
           {showConfirm ? (
             <div className="flex items-center gap-2 text-[10px]">
               <span className="text-red-400 font-bold uppercase tracking-widest">Are you sure?</span>
               <button onClick={handleDelete} className="text-white hover:underline">Yes</button>
               <span className="text-gray-400">/</span>
               <button onClick={() => setShowConfirm(false)} className="text-gray-400 hover:underline">Cancel</button>
             </div>
           ) : (
             <button onClick={() => setShowConfirm(true)} className="text-gray-400 hover:text-red-400 opacity-60 hover:opacity-100 transition-all">
               <TrashIcon className="w-4 h-4" />
             </button>
           )}
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-2">
          <textarea
            value={text}
            onChange={handleTextChange}
            placeholder="Write anything — intuitions, gotchas, connections to other concepts..."
            className="w-full bg-surface-900 border border-surface-600 rounded-lg p-3 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-surface-500 min-h-[140px] resize-y"
          />
          <div className="flex justify-end">
             <span className={`text-[10px] font-mono ${text.length > 4500 ? 'text-orange-500' : 'text-gray-600'}`}>
               {text.length} / 5000
             </span>
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-300 leading-relaxed line-clamp-2">
          {note}
        </div>
      )}
    </section>
  )
}

function TrashIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}
