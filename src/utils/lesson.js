/**
 * A "lesson" is anything with a card, a visualization and an exercise: a concept or a problem.
 * Problems have a `track`; they live under /problem and keep their progress and notes under their own keys,
 * because some share a slug with a concept (the LRU cache is both).
 */
export const SITE = 'https://learnblazinglyfast.tech'

const PROBLEM = 'problem/'

export const lessonPath = (lesson) => `/${lesson?.track ? 'problem' : 'concept'}/${lesson?.slug ?? ''}`
export const zinePath = (lesson) => (lesson.track ? `/problem/${lesson.slug}/zine` : `/zine/${lesson.slug}`)

/** The key a lesson's progress and notes are stored under. */
export const lessonKey = (lesson) => (lesson.track ? PROBLEM + lesson.slug : lesson.slug)
export const isProblemKey = (key) => key.startsWith(PROBLEM)
export const problemSlug = (key) => key.slice(PROBLEM.length)

export const DIFF_STYLE = {
  beginner:     'bg-green-900/30 text-green-400 border-green-900',
  intermediate: 'bg-yellow-900/30 text-yellow-400 border-yellow-900',
  advanced:     'bg-red-900/30 text-red-400 border-red-900',
}

export function domainAccent(domain) {
  switch (domain) {
    case 'DSA':
      return { text: 'text-dsa-400',      border: 'border-dsa-500',      ring: 'hover:border-dsa-500      hover:text-dsa-300'      }
    case 'ML':
      return { text: 'text-ml-400',       border: 'border-ml-500',       ring: 'hover:border-ml-400       hover:text-ml-300'       }
    case 'AI':
      return { text: 'text-ai-400',       border: 'border-ai-500',       ring: 'hover:border-ai-400       hover:text-ai-300'       }
    case 'Frontend':
      return { text: 'text-frontend-400', border: 'border-frontend-500', ring: 'hover:border-frontend-500 hover:text-frontend-300' }
    case 'Backend':
      return { text: 'text-backend-400',  border: 'border-backend-500',  ring: 'hover:border-backend-500  hover:text-backend-300'  }
    case 'Software Engineering':
      return { text: 'text-se-400',       border: 'border-se-500',       ring: 'hover:border-se-500       hover:text-se-300'       }
    case 'Business Logic':
      return { text: 'text-blue-400',     border: 'border-blue-500',     ring: 'hover:border-blue-500     hover:text-blue-300'     }
    default:
      return { text: 'text-gray-400',     border: 'border-gray-500',     ring: 'hover:border-gray-400     hover:text-gray-300'     }
  }
}
