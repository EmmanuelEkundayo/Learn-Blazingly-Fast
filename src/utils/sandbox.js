/**
 * Sandboxed JavaScript runner.
 *
 * User code runs in a Worker created inside an `<iframe sandbox="allow-scripts">`. The frame's
 * opaque origin keeps the code away from the app's DOM, cookies and storage; the Worker keeps
 * infinite loops off the page's main thread. Only `postMessage` crosses the boundary.
 *
 * Every run gets its own frame, so runs can overlap and no state leaks between them. Removing
 * the frame also kills its Worker.
 */

const TIMEOUT_MS = 5000;

// Runs inside the frame. `send(message)` reports back; a run is done once the code (including
// top-level await) has settled and no setTimeout callbacks are left.
const RUNNER = `
function run(code, send) {
  var MAX_LINES = 1000, lines = 0, timers = new Map(), settled = false, finished = false;
  var realSetTimeout = self.setTimeout.bind(self), realClearTimeout = self.clearTimeout.bind(self);

  function format(a) {
    if (a instanceof Error) return a.name + ': ' + a.message;
    if (a instanceof Map) return 'Map ' + format(Array.from(a));
    if (a instanceof Set) return 'Set ' + format(Array.from(a));
    if (typeof a === 'object' && a !== null) {
      try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
    }
    return String(a);
  }
  function emit(kind, args) {
    if (lines > MAX_LINES) return;
    lines++;
    send(lines > MAX_LINES
      ? { type: 'log', kind: 'error', text: 'Output stopped after ' + MAX_LINES + ' lines' }
      : { type: 'log', kind: kind, text: args.map(format).join(' ') });
  }
  function fail(err) { emit('error', [err && err.message ? err.message : err]); }
  function maybeDone() {
    // One extra task lets promise callbacks queued by the last timer run first
    realSetTimeout(function () {
      if (settled && timers.size === 0 && !finished) { finished = true; send({ type: 'done' }); }
    }, 0);
  }

  ['log', 'info', 'debug', 'warn'].forEach(function (k) {
    console[k] = function () { emit('output', Array.from(arguments)); };
  });
  console.error = function () { emit('error', Array.from(arguments)); };

  self.setTimeout = function (fn, ms) {
    var args = Array.prototype.slice.call(arguments, 2);
    var id = realSetTimeout(function () {
      try { if (typeof fn === 'function') fn.apply(null, args); } catch (e) { fail(e); }
      timers.delete(id);
      maybeDone();
    }, ms);
    timers.set(id, true);
    return id;
  };
  var realClearInterval = self.clearInterval.bind(self), realSetInterval = self.setInterval.bind(self);
  self.setInterval = function () {
    var id = realSetInterval.apply(null, arguments);
    timers.set(id, true);
    return id;
  };
  self.clearTimeout = self.clearInterval = function (id) {
    realClearTimeout(id); realClearInterval(id);
    if (timers.delete(id)) maybeDone();
  };
  self.addEventListener('unhandledrejection', function (e) { e.preventDefault(); fail(e.reason); });

  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  Promise.resolve()
    .then(function () { return new AsyncFunction(code)(); })
    .then(function (value) { if (value !== undefined && lines === 0) emit('output', [value]); }, fail)
    .then(function () { settled = true; maybeDone(); });
}`;

// "<" is escaped so user code containing a closing script tag can't end the frame's script early
const literal = value => JSON.stringify(String(value)).replace(/</g, '\\u003c');

function buildHtml(code) {
  return `<!doctype html><meta charset="utf-8"><script>
(function () {
  var send = function (m) { parent.postMessage(m, '*'); };
  var source = ${literal(RUNNER)} + ';onmessage = function (e) { run(e.data, function (m) { postMessage(m); }); };';
  try {
    var worker = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
    worker.onmessage = function (e) { send(e.data); };
    worker.onerror = function (e) { e.preventDefault(); send({ type: 'log', kind: 'error', text: e.message || 'Could not run the code' }); send({ type: 'done' }); };
    worker.postMessage(${literal(code)});
  } catch (err) {
    send({ type: 'log', kind: 'error', text: 'This browser blocked the code runner: ' + err.message });
    send({ type: 'done' });
  }
})();
</script>`;
}

/**
 * Execute `code` in a fresh sandbox.
 * Returns Promise<Array<{ text: string, kind: 'output'|'error' }>>.
 */
export function runSandboxedJS(code) {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('tabindex', '-1');
    frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:0;border:0';

    const logs = [];

    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.remove();
      resolve(logs);
    };

    const onMessage = (e) => {
      if (e.source !== frame.contentWindow || !e.data) return;
      if (e.data.type === 'log') logs.push({ text: String(e.data.text), kind: e.data.kind });
      else if (e.data.type === 'done') finish();
    };

    const timer = setTimeout(() => {
      logs.push({ text: `Execution timed out (${TIMEOUT_MS / 1000} second limit)`, kind: 'error' });
      finish();
    }, TIMEOUT_MS);

    window.addEventListener('message', onMessage);
    frame.srcdoc = buildHtml(code);
    document.body.appendChild(frame);
  });
}
