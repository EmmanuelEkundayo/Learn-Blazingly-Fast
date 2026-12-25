const designPatterns = {
  id: 'design-patterns',
  title: 'Design Patterns',
  color: 'violet',
  category: 'System Design',
  description: 'Common solutions to software design problems: creational, structural, and behavioral patterns',
  sections: [
    {
      title: 'Creational Patterns',
      items: [
        { label: 'Singleton', language: 'javascript', code: `class Singleton {\n  constructor() {\n    if (!Singleton.instance) Singleton.instance = this;\n    return Singleton.instance;\n  }\n}`, note: 'Ensures a class has only one instance and provides a global access point' },
        { label: 'Factory Method', language: 'javascript', code: `class Creator {\n  static create(type) {\n    if (type === 'A') return new ProductA();\n    return new ProductB();\n  }\n}`, note: 'Defines an interface for creating objects, but lets subclasses decide which class to instantiate' },
        { label: 'Builder', language: 'javascript', code: `class UserBuilder {\n  setName(name) { this.name = name; return this; }\n  setAge(age) { this.age = age; return this; }\n  build() { return new User(this); }\n}`, note: 'Separates the construction of a complex object from its representation' },
        { label: 'Prototype', language: 'javascript', code: `const base = {\n  greet() { return \`Hi, \${this.name}\` },\n}\nconst ada = Object.create(base)   // ada falls back to base\nada.name = 'Ada'\nada.greet()                       // 'Hi, Ada'\n\nconst copy = structuredClone({ size: 2, tags: ['a'] })   // a full copy`, note: 'Creates new objects by copying an existing object (the prototype)' }
      ]
    },
    {
      title: 'Structural Patterns',
      items: [
        { label: 'Adapter', language: 'javascript', code: `class Adapter {\n  constructor(legacy) { this.legacy = legacy; }\n  request() { return this.legacy.oldRequest(); }\n}`, note: 'Allows interfaces that are incompatible to work together' },
        { label: 'Decorator', language: 'javascript', code: `// Add behaviour without touching the original\nconst withTiming = (fn) => (...args) => {\n  const start = performance.now()\n  const result = fn(...args)\n  console.log(fn.name, performance.now() - start, 'ms')\n  return result\n}\nconst add = (a, b) => a + b\nconst timedAdd = withTiming(add)\ntimedAdd(1, 2)   // 3, and logs the time`, note: 'Attaches additional responsibilities to an object dynamically' },
        { label: 'Facade', language: 'javascript', code: `class ApiFacade {\n  constructor() { this.auth = new Auth(); this.db = new DB(); }\n  save(data) { if (this.auth.check()) this.db.insert(data); }\n}`, note: 'Provides a simplified interface to a library, a framework, or any other complex set of classes' },
        { label: 'Proxy', language: 'javascript', code: `const user = { name: 'Ada' }\nconst safe = new Proxy(user, {\n  get(obj, prop) {\n    if (!(prop in obj)) throw new Error(\`No property \${String(prop)}\`)\n    return obj[prop]\n  },\n  set() { throw new Error('Read only') },\n})\nsafe.name    // 'Ada'\n// safe.nmae throws, instead of quietly giving undefined`, note: 'Provides a surrogate or placeholder for another object to control access' }
      ]
    },
    {
      title: 'Behavioral Patterns',
      items: [
        { label: 'Observer', language: 'javascript', code: `class Subject {\n  subs = new Set()\n  subscribe(fn) {\n    this.subs.add(fn)\n    return () => this.subs.delete(fn)   // call this to stop listening\n  }\n  notify(data) { this.subs.forEach((fn) => fn(data)) }\n}\nconst news = new Subject()\nconst stop = news.subscribe((text) => console.log('Got', text))\nnews.notify('hello')   // Got hello\nstop()`, note: 'Defines a one-to-many dependency so that when one object changes state, all its dependents are notified' },
        { label: 'Strategy', language: 'javascript', code: `// Swap the rule without changing the code that uses it\nconst shipping = {\n  standard: (kg) => 5 + kg,\n  express: (kg) => 12 + kg * 2,\n  pickup: () => 0,\n}\nconst cost = (method, kg) => shipping[method](kg)\ncost('express', 3)   // 18`, note: 'Defines a family of algorithms, encapsulates each one, and makes them interchangeable' },
        { label: 'Command', language: 'javascript', code: `// Actions as objects, so they can be undone\nconst history = []\nconst run = (command) => { command.do(); history.push(command) }\nconst undo = () => history.pop()?.undo()\n\nlet text = ''\nconst type = (letters) => ({\n  do: () => { text += letters },\n  undo: () => { text = text.slice(0, -letters.length) },\n})\nrun(type('hi'))   // text is 'hi'\nundo()            // text is ''`, note: 'Encapsulates a request as an object, allowing you to parameterize clients with different requests' },
        { label: 'Chain of Responsibility', language: 'javascript', code: `// Each step handles the request or passes it on: this is how middleware works\nconst chain = (...steps) => (req) => {\n  const next = (i) => steps[i]?.(req, () => next(i + 1))\n  return next(0)\n}\nconst auth = (req, next) => (req.user ? next() : 'Sign in first')\nconst log = (req, next) => { console.log(req.path); return next() }\nconst page = (req) => \`Hello \${req.user}\`\n\nchain(log, auth, page)({ path: '/', user: 'Ada' })   // 'Hello Ada'`, note: 'Passes requests along a chain of handlers; any handler can decide to process or pass' }
      ]
    },
    {
      title: 'Behavioral (Cont.)',
      items: [
        { label: 'State', language: 'javascript', code: `// Each state decides what comes next\nconst lights = {\n  green: { next: 'yellow', wait: 30 },\n  yellow: { next: 'red', wait: 3 },\n  red: { next: 'green', wait: 20 },\n}\nclass TrafficLight {\n  state = 'red'\n  change() { this.state = lights[this.state].next }\n}\nconst light = new TrafficLight()\nlight.change()   // now green`, note: 'Allows an object to alter its behavior when its internal state changes' },
        { label: 'Template Method', language: 'javascript', code: `class Base {\n  template() { this.step1(); this.step2(); }\n  step1() { throw new Error('implement'); }\n}`, note: 'Defines the skeleton of an algorithm in the superclass but lets subclasses override specific steps' },
        { label: 'Mediator', language: 'javascript', code: `// People talk to the room, not to each other\nclass ChatRoom {\n  users = new Map()\n  join(user) { this.users.set(user.name, user) }\n  send(from, text) {\n    for (const [name, user] of this.users) {\n      if (name !== from) user.receive(from, text)\n    }\n  }\n}`, note: 'Reduces direct communications between objects and forces them to collaborate via a mediator object' },
        { label: 'Iterator', language: 'javascript', code: `class Playlist {\n  songs = ['One', 'Two', 'Three']\n  *[Symbol.iterator]() {\n    for (const song of this.songs) yield song\n  }\n}\nfor (const song of new Playlist()) console.log(song)\nconst [first] = new Playlist()   // 'One'`, note: 'Lets you traverse elements of a collection without exposing its underlying representation' }
      ]
    },
    {
      title: 'SOLID Principles',
      items: [
        { label: 'S - Single Responsibility', language: 'text', code: `A class should have only one reason to change\n\nBad    User saves itself, sends email and builds PDFs\nGood   User, UserRepository, Mailer, PdfReport`, note: 'Each class should do one thing and do it well' },
        { label: 'O - Open/Closed', language: 'text', code: `Open for extension, closed for modification\n\nBad    a growing switch (shape.type) in every function\nGood   each shape has its own area(): a new shape is a new file`, note: 'Use inheritance or composition to add behavior' },
        { label: 'L - Liskov Substitution', language: 'text', code: `Subtypes must work anywhere their base type does\n\nBad    Penguin extends Bird, and fly() throws an error\nGood   Bird, and a separate FlyingBird that has fly()`, note: 'Derived classes must not break the parent class contract' },
        { label: 'I - Interface Segregation', language: 'text', code: `Nobody should have to depend on methods they don't use\n\nBad    Machine { print, scan, fax } forced on a simple printer\nGood   Printer, Scanner and Fax: take only what you need`, note: 'Prefer many small specific interfaces over one large general interface' },
        { label: 'D - Dependency Inversion', language: 'text', code: `Depend on abstractions, not on details\n\nBad    OrderService creates its own new MySqlDatabase()\nGood   OrderService receives any object with save(order):\n       a real database in production, a fake one in tests`, note: 'Depend on interfaces, not concretion' }
      ]
    },
    {
      title: 'Architectural Patterns',
      items: [
        { label: 'MVC (Model-View-Controller)', language: 'text', code: `Model        data and rules\nView         what the user sees\nController   takes input, updates the model, picks the view\n\nRails, Django and Laravel all work this way` },
        { label: 'Microservices', language: 'text', code: `Small services, each with its own data, deployed on their own\n\nFor       teams ship separately, scale one part at a time\nAgainst   network failures, harder debugging, no easy joins or transactions\nStart with one well-organised app; split when a real need appears` },
        { label: 'Event-Driven', language: 'text', code: `Something happens, an event is published, and others react\n\norder.placed -> send email, update stock, tell the warehouse\n\nFor       parts don't know about each other; easy to add more\nAgainst   results arrive later, and events can come twice: handle repeats safely` },
        { label: 'Layered (N-Tier)', language: 'text', code: `Presentation  ->  routes, screens\nBusiness      ->  rules\nPersistence   ->  queries\nDatabase\n\nEach layer talks only to the one below it` }
      ]
    },
    {
      title: 'More Patterns',
      items: [
        { label: 'Composite', language: 'javascript', code: `class File { constructor(size) { this.size = size } total() { return this.size } }\nclass Folder {\n  constructor(items) { this.items = items }\n  total() { return this.items.reduce((sum, i) => sum + i.total(), 0) }   // same method as File\n}\nnew Folder([new File(3), new Folder([new File(4)])]).total()   // 7` },
        { label: 'Abstract Factory', language: 'javascript', code: `const themes = {\n  dark: { button: () => new DarkButton(), input: () => new DarkInput() },\n  light: { button: () => new LightButton(), input: () => new LightInput() },\n}\nconst ui = themes[user.theme]    // a matching family, chosen once\nui.button()` },
        { label: 'Visitor and Memento', language: 'javascript', code: `// Visitor: new operations without changing the classes\nconst print = { num: n => String(n.value), add: n => \`\${visit(n.a, print)} + \${visit(n.b, print)}\` }\nconst visit = (node, visitor) => visitor[node.type](node)\n\n// Memento: snapshots for undo\nconst history = []\nconst save = state => history.push(structuredClone(state))\nconst undo = () => history.pop()` },
        { label: 'Dependency Injection', language: 'javascript', code: `class Signup {\n  constructor({ users, mailer, now = () => new Date() }) {\n    Object.assign(this, { users, mailer, now })\n  }\n  async run(email) {\n    await this.users.add({ email, joined: this.now() })\n    await this.mailer.send(email, 'Welcome')\n  }\n}\n// In a test: new Signup({ users: fakeUsers, mailer: fakeMailer, now: () => fixedDate })` },
        { label: 'Repository', language: 'javascript', code: `class UserRepository {\n  constructor(db) { this.db = db }\n  byId(id) { return this.db.one('SELECT * FROM users WHERE id = $1', [id]) }\n  active() { return this.db.many('SELECT * FROM users WHERE deleted_at IS NULL') }\n}\n// Business code never sees SQL, so storage can change in one place` },
      ]
    },
    {
      title: 'Choosing a Pattern',
      items: [
        { label: 'Problem to pattern', language: 'text', code: `Many ifs choosing a behaviour             Strategy\nBehaviour depends on current state        State\nTell many listeners about a change        Observer\nUndo, queue or log actions                Command\nAwkward third-party interface             Adapter\nComplicated subsystem                     Facade\nAdd features without subclassing          Decorator\nControl access, cache or load lazily      Proxy\nConstructor with ten options              Builder\nTreat one and many the same               Composite` },
        { label: 'Code smells', language: 'text', code: `Long function               extract smaller ones, named by what they do\nLong parameter list         pass one object\nSame change in many files   move that knowledge into one place\nClass that does everything  split by reason to change\nCopied three times          now extract it (twice may be a coincidence)\nComments explaining what    rename things until the comment is unnecessary` },
        { label: 'When not to use one', language: 'text', code: `A pattern costs indirection. Add it when the second real case arrives,\nnot because it might. In many languages a plain function already is\nStrategy, Command or Factory. A module is already a Singleton.` },
      ]
    },
  ]
}

export default designPatterns
