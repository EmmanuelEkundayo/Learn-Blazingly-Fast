const reactHooks = {
  id: 'react-hooks',
  title: 'React Hooks',
  color: 'cyan',
  category: 'Frontend',
  description: 'A comprehensive guide to every built-in React hook and custom hook patterns',
  sections: [
    {
      title: 'useState',
      items: [
        { label: 'Basic State', language: 'jsx', code: `const [count, setCount] = useState(0);\nsetCount(count + 1);\nsetCount(0);`, note: 'The simplest hook for managing local component state' },
        { label: 'Functional Updates', language: 'jsx', code: `setCount(prev => prev + 1);`, note: 'Use this whenever the new state depends on the previous state' },
        { label: 'Lazy Initialization', language: 'jsx', code: `const [state, setState] = useState(() => {\n  const initial = calculateExpensiveValue();\n  return initial;\n});`, note: 'The initializer function only runs once on mount' },
        { label: 'Object/Array State', language: 'jsx', code: `setForm(prev => ({ ...prev, name: 'Alice' }));\nsetList(prev => [...prev, newItem]);`, note: 'React does not merge state automatically - you must spread manually' }
      ]
    },
    {
      title: 'useEffect',
      items: [
        { label: 'Basic Effect', language: 'jsx', code: `useEffect(() => {\n  // Runs after EVERY render\n});` },
        { label: 'Dependency Array', language: 'jsx', code: `useEffect(() => {\n  // Runs on mount and when [id] changes\n}, [id]);` },
        { label: 'Mount Only', language: 'jsx', code: `useEffect(() => {\n  // Runs only ONCE on mount\n}, []);` },
        { label: 'Cleanup', language: 'jsx', code: `useEffect(() => {\n  const sub = api.subscribe();\n  return () => sub.unsubscribe();\n}, []);`, note: 'The cleanup function runs before the next effect and on unmount' }
      ]
    },
    {
      title: 'useContext',
      items: [
        { label: 'Consume Context', language: 'jsx', code: `const theme = useContext(ThemeContext);`, note: 'Avoids prop drilling by sharing data deep through the tree' },
        { label: 'Create Context', language: 'jsx', code: `const MyContext = createContext(defaultValue);` },
        { label: 'Provide Context', language: 'jsx', code: `<MyContext.Provider value={value}>\n  {children}\n</MyContext.Provider>`, note: 'Any component inside the provider can access the value' },
        { label: 'Custom Context Hook', language: 'jsx', code: `function useTheme() {\n  const ctx = useContext(ThemeContext);\n  if (!ctx) throw new Error('Outside Provider');\n  return ctx;\n}` }
      ]
    },
    {
      title: 'useReducer',
      items: [
        { label: 'Reducer Pattern', language: 'jsx', code: `function reducer(state, action) {\n  switch (action.type) {\n    case 'inc': return { count: state.count + 1 };\n    default: return state;\n  }\n}` },
        { label: 'Basic Usage', language: 'jsx', code: `const [state, dispatch] = useReducer(reducer, { count: 0 });` },
        { label: 'Dispatching Actions', language: 'jsx', code: `dispatch({ type: 'inc' });`, note: 'Clean way to manage complex state logic' },
        { label: 'Initialization', language: 'jsx', code: `const [state, dispatch] = useReducer(reducer, initialArg, init);` }
      ]
    },
    {
      title: 'useRef',
      items: [
        { label: 'DOM Access', language: 'jsx', code: `const inputRef = useRef(null);\n// ...\n<input ref={inputRef} />\ninputRef.current.focus();`, note: 'Directly interact with a DOM node' },
        { label: 'Mutable Instance Var', language: 'jsx', code: `const count = useRef(0);\ncount.current++;`, note: 'Changing .current does NOT trigger a re-render' },
        { label: 'Store Timer ID', language: 'jsx', code: `const timer = useRef(null);\nuseEffect(() => {\n  timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);\n  return () => clearInterval(timer.current);\n}, []);\n\nconst pause = () => clearInterval(timer.current);` }
      ]
    },
    {
      title: 'Performance Hooks',
      items: [
        { label: 'useMemo', language: 'jsx', code: `const result = useMemo(() => expensive(a, b), [a, b]);`, note: 'Caches the RESULT of a computation' },
        { label: 'useCallback', language: 'jsx', code: `const handler = useCallback(() => doSomething(a), [a]);`, note: 'Caches the FUNCTION reference itself' },
        { label: 'useTransition', language: 'jsx', code: `const [isPending, startTransition] = useTransition();\nstartTransition(() => { setState(slowVal); });`, note: 'Marks a state update as non-urgent (React 18)' },
        { label: 'useDeferredValue', language: 'jsx', code: `const deferredVal = useDeferredValue(val);`, note: 'Defers updating a value to keep the UI responsive' }
      ]
    },
    {
      title: 'Advanced Hooks',
      items: [
        { label: 'useLayoutEffect', language: 'jsx', code: `useLayoutEffect(() => {\n  // measure DOM before painting\n}, []);`, note: 'Runs synchronously after DOM mutations but before browser paint' },
        { label: 'useImperativeHandle', language: 'jsx', code: `function FancyInput({ ref }) {              // React 19; before that, wrap in forwardRef\n  const input = useRef(null)\n  useImperativeHandle(ref, () => ({\n    focus: () => input.current.focus(),\n    clear: () => { input.current.value = '' },\n  }), [])\n  return <input ref={input} />\n}\n// The parent can call ref.current.focus() and clear(), and nothing else`, note: 'Customizes the instance value exposed to parents' },
        { label: 'useId', language: 'jsx', code: `const id = useId();`, note: 'Stable ID for accessibility, works with server rendering' },
        { label: 'useSyncExternalStore', language: 'jsx', code: `const state = useSyncExternalStore(subscribe, getSnapshot);`, note: 'Recommended for libraries to subscribe to external stores' }
      ]
    },
    {
      title: 'Custom Hooks',
      items: [
        { label: 'Definition', language: 'jsx', code: `function useMyHook() {\n  const [val, setVal] = useState();\n  return val;\n}`, note: 'Must always start with "use"' },
        { label: 'Rules of Hooks', language: 'text', code: `1. Only call hooks at the Top Level\n2. Only call hooks from React Functions\n3. Don't call hooks inside loops or conditions` },
        { label: 'Extracting Logic', language: 'jsx', code: `// Shared logic in one place, used by any component\nfunction useWindowWidth() {\n  const [width, setWidth] = useState(window.innerWidth)\n  useEffect(() => {\n    const update = () => setWidth(window.innerWidth)\n    window.addEventListener('resize', update)\n    return () => window.removeEventListener('resize', update)\n  }, [])\n  return width\n}\n\nconst isPhone = useWindowWidth() < 640` }
      ]
    },
    {
      title: 'Hooks Testing',
      items: [
        { label: 'renderHook', language: 'jsx', code: `const { result } = renderHook(() => useMyHook());` },
        { label: 'act', language: 'jsx', code: `act(() => { result.current.update(); });`, note: 'Ensures all updates are processed before assertions' }
      ]
    },
    {
      title: 'Rules & Dependencies',
      items: [
        { label: 'The rules', language: 'text', code: `1. Call hooks at the top level: never inside if, loops, or after an early return\n2. Call them only from components or other hooks\n3. List every value from the component that the effect uses\n4. Never silence exhaustive-deps to "run once": move the value out instead\n\nuse() is the exception: it may be called inside conditions and loops` },
        { label: 'You might not need an effect', language: 'javascript', code: `// Bad: derived state kept in sync by an effect\nuseEffect(() => setFull(first + ' ' + last), [first, last])\nconst full = first + ' ' + last            // just calculate it\n\n// Bad: resetting state when a prop changes\nuseEffect(() => setText(''), [userId])\n<Profile key={userId} />                   // a new key gives fresh state` },
        { label: 'Fetching without races', language: 'javascript', code: `useEffect(() => {\n  const controller = new AbortController()\n  fetch(\`/api/users/\${id}\`, { signal: controller.signal })\n    .then(r => r.json())\n    .then(setUser)\n    .catch(e => { if (e.name !== 'AbortError') setError(e) })\n  return () => controller.abort()          // the old request can't overwrite the new one\n}, [id])` },
        { label: 'Stale closures', language: 'javascript', code: `useEffect(() => {\n  const id = setInterval(() => setCount(count + 1), 1000)  // always sees the first count\n  return () => clearInterval(id)\n}, [])\n// Fix: pass a function, so React supplies the latest value\nsetCount(c => c + 1)` },
      ]
    },
    {
      title: 'React 19 Hooks',
      items: [
        { label: 'useActionState and useFormStatus', language: 'javascript', code: `const [state, formAction, pending] = useActionState(saveUser, { error: null })\n\nimport { useFormStatus } from 'react-dom'\nfunction Submit() {                        // must be rendered inside the <form>\n  const { pending } = useFormStatus()\n  return <button disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>\n}` },
        { label: 'useOptimistic', language: 'javascript', code: `const [likes, addLike] = useOptimistic(serverLikes, n => n + 1)\nasync function like() {\n  addLike()                  // shown at once, rolled back if the action fails\n  await saveLike()\n}\n<form action={like}><button>{likes}</button></form>` },
        { label: 'useSyncExternalStore', language: 'javascript', code: `const online = useSyncExternalStore(\n  notify => {\n    window.addEventListener('online', notify)\n    window.addEventListener('offline', notify)\n    return () => { window.removeEventListener('online', notify); window.removeEventListener('offline', notify) }\n  },\n  () => navigator.onLine,\n  () => true,                // value used while server rendering\n)` },
      ]
    },
  ]
}

export default reactHooks
