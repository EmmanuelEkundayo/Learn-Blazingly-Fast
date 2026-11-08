// Project catalog — every project JSON bundled into one chunk (loaded dynamically by App.jsx).
const modules = import.meta.glob('./*.json', { eager: true, import: 'default' })

export default Object.values(modules)
