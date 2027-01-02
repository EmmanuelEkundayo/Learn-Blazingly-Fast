// Problem catalog. Lists and search only need this summary; the rest of a problem (code, pictures, exercise)
// is its own small chunk that loads when its page opens. catalog.json is written by `npm run problems`.
import catalog from './catalog.json'

const files = import.meta.glob(['./leetcode/*.json', './system-design/*.json'], { import: 'default' })

export default catalog

/** Everything about one problem. Rejects if its chunk can't be loaded. */
export const loadProblem = ({ track, slug }) => files[`./${track}/${slug}.json`]()
