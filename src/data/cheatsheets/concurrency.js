const concurrency = {
  id: 'concurrency',
  title: 'Concurrency',
  color: 'orange',
  category: 'Backend',
  description: 'Threads, async, locks, deadlocks, and concurrency in Python, JavaScript, and Java',
  sections: [
    {
      title: 'Core Concepts',
      items: [
        { label: 'Vocabulary', language: 'text', code: `Concurrency      dealing with many tasks at once (interleaved)
Parallelism      doing many tasks at the same instant (multiple cores)
Process          own memory space; isolated, heavier
Thread           shares memory with its process; lighter, needs locking
Race condition   result depends on the timing of threads
Critical section code that must run in only one thread at a time
Atomic           happens all at once; no one sees a half-done state` },
        { label: 'I/O-bound vs CPU-bound', language: 'text', code: `I/O-bound (network, disk, DB)  -> async or threads; waiting dominates
CPU-bound (math, parsing)      -> multiple processes / cores`, note: 'Picking the wrong model is the most common concurrency performance mistake' },
        { label: 'A race in 3 lines', language: 'text', code: `counter += 1   is really:   read counter -> add 1 -> write counter

Thread A reads 5      Thread B reads 5
Thread A writes 6     Thread B writes 6    -> one increment lost` },
      ]
    },
    {
      title: 'Synchronization Primitives',
      items: [
        { label: 'Toolbox', language: 'text', code: `Mutex / lock         one holder at a time
Read-write lock      many readers OR one writer
Semaphore(n)         at most n holders (connection pools, rate limits)
Condition variable   wait until some state is true, get notified
Atomic variable      lock-free counters and flags (compare-and-swap)
Channel / queue      pass data instead of sharing it` },
        { label: 'Rules of thumb', language: 'text', code: `Hold locks for as short a time as possible
Never do I/O or call unknown code while holding a lock
Prefer immutable data and message passing over shared state
Use the concurrent collections your language provides` },
      ]
    },
    {
      title: 'Deadlocks',
      items: [
        { label: 'Four conditions (all required)', language: 'text', code: `1. Mutual exclusion  a resource can be held by one thread
2. Hold and wait     holding one lock while waiting for another
3. No preemption     locks cannot be taken away
4. Circular wait     A waits for B, B waits for A`, note: 'Break any one condition and deadlock cannot happen' },
        { label: 'Prevention', language: 'text', code: `Always acquire locks in the same global order
Use tryLock with a timeout and back off
Take all needed locks at once, or use a single coarser lock
Livelock: threads keep yielding to each other; add random backoff
Starvation: a thread never gets the lock; use fair locks` },
      ]
    },
    {
      title: 'Python',
      items: [
        { label: 'Threads + lock', language: 'python', code: `import threading

lock = threading.Lock()
counter = 0

def work():
    global counter
    for _ in range(100_000):
        with lock:
            counter += 1`, note: 'In the standard CPython build the GIL lets one thread run Python bytecode at a time, so threads help I/O, not CPU work' },
        { label: 'Executors', language: 'python', code: `from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

with ThreadPoolExecutor(max_workers=10) as ex:      # I/O-bound
    pages = list(ex.map(fetch, urls))

with ProcessPoolExecutor() as ex:                   # CPU-bound
    results = list(ex.map(crunch, chunks))` },
        { label: 'asyncio', language: 'python', code: `import asyncio

async def fetch(session, url):
    async with session.get(url) as r:
        return await r.text()

async def main():
    results = await asyncio.gather(*(fetch(s, u) for u in urls))
    sem = asyncio.Semaphore(5)                       # limit concurrency
    async with sem:
        ...

asyncio.run(main())`, note: 'One blocking call (time.sleep, requests.get) freezes the whole event loop. Use async libraries or asyncio.to_thread' },
      ]
    },
    {
      title: 'JavaScript',
      items: [
        { label: 'Event loop order', language: 'javascript', code: `console.log('A')
setTimeout(() => console.log('B'), 0)        // macrotask
Promise.resolve().then(() => console.log('C')) // microtask
console.log('D')
// A, D, C, B`, note: 'Sync code runs first, then all microtasks (promises), then the next macrotask (timers, I/O)' },
        { label: 'Promise combinators', language: 'javascript', code: `await Promise.all(tasks)         // all succeed, or reject on first failure
await Promise.allSettled(tasks)  // wait for all, get each status
await Promise.race(tasks)        // first to settle (success or failure)
await Promise.any(tasks)         // first success`, note: 'Start independent requests together and await them with Promise.all instead of awaiting one by one' },
        { label: 'Real parallelism', language: 'javascript', code: `// Node.js
import { Worker } from 'node:worker_threads'
const worker = new Worker('./heavy.js', { workerData: input })
worker.on('message', result => console.log(result))

// Browser: new Worker('worker.js') + postMessage`, note: 'JS runs your code on one thread; CPU-heavy work blocks everything unless moved to a worker' },
      ]
    },
    {
      title: 'Java',
      items: [
        { label: 'Locks & atomics', language: 'java', code: `synchronized (this) { count++; }

AtomicInteger hits = new AtomicInteger();
hits.incrementAndGet();

Map<String, Integer> m = new ConcurrentHashMap<>();
m.merge(key, 1, Integer::sum);       // atomic per-key update` },
        { label: 'Executors & futures', language: 'java', code: `ExecutorService pool = Executors.newFixedThreadPool(8);
Future<String> f = pool.submit(() -> fetch(url));
String body = f.get();
pool.shutdown();

CompletableFuture.supplyAsync(() -> fetch(url))
    .thenApply(String::length)
    .thenAccept(System.out::println);` },
        { label: 'Virtual threads (Java 21+)', language: 'java', code: `try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (String url : urls) ex.submit(() -> fetch(url));
}`, note: 'Cheap threads for blocking I/O: thousands of concurrent requests without async callbacks' },
      ]
    },
    {
      title: 'Patterns',
      items: [
        { label: 'Common designs', language: 'text', code: `Producer-consumer  producers push to a bounded queue, workers pull
Thread pool        reuse a fixed set of workers for many tasks
Fan-out / fan-in   split work, run in parallel, merge results
Backpressure       bounded queues make fast producers slow down
Idempotency        safe to retry: same request twice = same result
Optimistic lock    version column; retry if it changed (databases)` },
        { label: 'Interview checklist', language: 'text', code: `What is shared, and who writes it?
What happens if two requests arrive at the same moment?
Can a retry cause a duplicate (double charge)?
What is the lock order?
What bounds the queue / pool size?` },
      ]
    },
    {
      title: 'Go & Rust',
      items: [
        { label: 'Go: goroutines and channels', language: 'go', code: `results := make(chan int)\nvar wg sync.WaitGroup\nfor _, n := range []int{1, 2, 3} {\n	wg.Add(1)\n	go func() {\n		defer wg.Done()\n		results <- n * n\n	}()\n}\ngo func() { wg.Wait(); close(results) }()\nfor r := range results {\n	fmt.Println(r)\n}` },
        { label: 'Rust: threads that can\'t race', language: 'rust', code: `use std::sync::{Arc, Mutex};\nuse std::thread;\n\nlet total = Arc::new(Mutex::new(0));\nlet handles: Vec<_> = (0..4).map(|i| {\n    let total = Arc::clone(&total);\n    thread::spawn(move || *total.lock().unwrap() += i)\n}).collect();\nfor h in handles { h.join().unwrap(); }\nprintln!("{}", *total.lock().unwrap());   // 6` },
      ]
    },
    {
      title: 'Building Blocks in Code',
      items: [
        { label: 'Limit how many run at once', language: 'javascript', code: `async function mapLimit(items, limit, fn) {\n  const results = [], queue = [...items.entries()]\n  await Promise.all(Array.from({ length: limit }, async () => {\n    while (queue.length) {\n      const [i, item] = queue.shift()\n      results[i] = await fn(item)\n    }\n  }))\n  return results\n}\nawait mapLimit(urls, 5, url => fetch(url))` },
        { label: 'Producer and consumer', language: 'python', code: `import queue, threading\n\njobs = queue.Queue(maxsize=100)     # full queue makes the producer wait\n\ndef worker():\n    while (job := jobs.get()) is not None:\n        process(job)\n\nthreads = [threading.Thread(target=worker) for _ in range(4)]\nfor t in threads: t.start()\nfor job in source: jobs.put(job)\nfor _ in threads: jobs.put(None)    # one stop signal per worker\nfor t in threads: t.join()` },
        { label: 'asyncio semaphore', language: 'python', code: `import asyncio\n\nlimit = asyncio.Semaphore(10)\n\nasync def fetch(session, url):\n    async with limit:               # at most 10 at once\n        async with session.get(url) as r:\n            return await r.text()` },
        { label: 'Retry with backoff', language: 'javascript', code: `async function retry(fn, tries = 5) {\n  for (let i = 0; ; i++) {\n    try { return await fn() }\n    catch (err) {\n      if (i === tries - 1) throw err\n      const wait = Math.random() * 100 * 2 ** i   // random, so clients don't retry together\n      await new Promise(r => setTimeout(r, wait))\n    }\n  }\n}` },
      ]
    },
    {
      title: 'Bugs & How to Find Them',
      items: [
        { label: 'Kinds of bug', language: 'text', code: `Race condition    the result depends on timing\nLost update       two read, both write, one change disappears\nDeadlock          each waits for the other, forever\nLivelock          both keep reacting, neither progresses\nStarvation        one never gets its turn\nCheck-then-act    if (!exists) create(): another thread can get in between` },
        { label: 'Tools', language: 'bash', code: `go test -race ./...\ng++ -g -fsanitize=thread main.cpp && ./a.out\njstack <pid>                          # Java thread dump: shows deadlocks\nPYTHONASYNCIODEBUG=1 python app.py    # slow callbacks, forgotten awaits` },
        { label: 'Memory visibility', language: 'text', code: `Without synchronization, one thread may never see another's write.\nA lock, atomic or volatile creates "happens-before": everything written\nbefore the release is visible after the acquire.\nvolatile (Java) makes reads and writes visible, but count++ is still not atomic.` },
      ]
    },
  ]
}

export default concurrency
