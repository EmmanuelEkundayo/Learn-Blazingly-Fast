// Concept catalog — every concept JSON bundled into one chunk.
// App.jsx imports this module dynamically, so the catalog loads as a single request
// after first paint instead of one request per concept file.
const modules = import.meta.glob('./*.json', { eager: true, import: 'default' })

export default Object.values(modules)
