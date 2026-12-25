const rust = {
  id: 'rust', title: 'Rust', color: 'orange',
  category: 'Languages',
  description: 'Ownership, enums, traits, error handling, iterators, async and Cargo',
  sections: [
    {
      title: 'Basics',
      items: [
        { label: 'Variables and types', language: 'rust', code: `let x = 5;                    // cannot change\nlet mut y = 10;               // can change\ny += x;\nlet y = "now a string";       // shadowing: a new variable\nconst MAX: u32 = 100_000;\n\nlet n: i64 = -3;              // i8..i128, u8..u128, isize, usize\nlet f = 2.5_f64;\nlet t: (i32, &str) = (1, "a");\nlet a = [0; 5];               // five zeros\nlet big = n as f64;           // explicit conversion\nprintln!("{x} {y:?} {f:.2} {t:?}");` },
        { label: 'Functions and control flow', language: 'rust', code: `fn square(n: i32) -> i32 {\n    n * n                     // no semicolon: this is the return value\n}\n\nlet size = if x > 3 { "big" } else { "small" };\nfor i in 0..3 { println!("{i}"); }     // 0 1 2\nfor i in 0..=3 {}                      // includes 3\nwhile y > 0 { y -= 1; }\nlet found = loop { break 42; };        // loop can return a value` },
        { label: 'Strings', language: 'rust', code: `let s: &str = "literal";               // borrowed text\nlet mut owned = String::from("hi");    // growable, on the heap\nowned.push_str(" there");\nlet both = format!("{s} {owned}");\ns.len();                               // bytes, not characters\ns.chars().rev().collect::<String>();\n"a,b".split(',').collect::<Vec<_>>();\n"42".parse::<i32>();                   // Ok(42)\ns.trim(); s.contains("it"); s.to_uppercase();` },
      ]
    },
    {
      title: 'Ownership & Borrowing',
      items: [
        { label: 'The three rules', language: 'rust', code: `// 1. Every value has one owner\n// 2. Assigning or passing it moves it (simple types like i32 are copied)\n// 3. When the owner goes out of scope, the value is dropped\nlet a = String::from("hi");\nlet b = a;                    // moved: a can't be used any more\nlet c = b.clone();            // a real copy\nprintln!("{b} {c}");` },
        { label: 'Borrowing', language: 'rust', code: `fn length(s: &String) -> usize { s.len() }     // look, don't take\nfn shout(s: &mut String) { s.push('!'); }      // change, don't take\n\nlet mut s = String::from("hey");\nlength(&s);\nshout(&mut s);\n// At any moment: many & readers, or exactly one &mut writer` },
        { label: 'Lifetimes', language: 'rust', code: `// The result lives no longer than the shorter-lived input\nfn longest<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() > b.len() { a } else { b }\n}\nstruct Parser<'a> { input: &'a str }   // must not outlive the text it borrows\nlet s: &'static str = "lives for the whole program";` },
        { label: 'Smart pointers', language: 'text', code: `Box<T>              one owner, on the heap; recursive types, dyn Trait\nRc<T>               several owners, one thread\nArc<T>              several owners, many threads\nRefCell<T>          borrow rules checked while running (panics if broken)\nMutex<T>, RwLock<T> change shared data across threads: Arc<Mutex<T>>` },
      ]
    },
    {
      title: 'Structs, Enums & Matching',
      items: [
        { label: 'Structs and methods', language: 'rust', code: `#[derive(Debug, Clone, PartialEq, Default)]\nstruct User { id: u32, name: String }\n\nimpl User {\n    fn new(id: u32, name: &str) -> Self {\n        Self { id, name: name.to_string() }\n    }\n    fn label(&self) -> String { format!("#{} {}", self.id, self.name) }\n    fn rename(&mut self, name: &str) { self.name = name.into(); }\n}\nlet u = User::new(1, "Ada");\nlet v = User { id: 2, ..u.clone() };` },
        { label: 'Enums and match', language: 'rust', code: `enum Shape {\n    Circle { r: f64 },\n    Rect(f64, f64),\n    Empty,\n}\nfn area(s: &Shape) -> f64 {\n    match s {                              // must handle every case\n        Shape::Circle { r } => 3.14 * r * r,\n        Shape::Rect(w, h) if w == h => w * w,\n        Shape::Rect(w, h) => w * h,\n        Shape::Empty => 0.0,\n    }\n}\nmatch n { 0 => "zero", 1..=9 => "digit", _ => "more" };` },
        { label: 'Option', language: 'rust', code: `let first: Option<&i32> = v.first();       // Some or None: there is no null\n\nif let Some(x) = first { println!("{x}"); }\nlet Some(x) = first else { return };       // leave early\nfirst.copied().unwrap_or(0);\nfirst.map(|x| x * 2);\nname.as_deref().unwrap_or("guest");` },
      ]
    },
    {
      title: 'Error Handling',
      items: [
        { label: 'Result and ?', language: 'rust', code: `use std::fs;\n\nfn read_port(path: &str) -> Result<u16, Box<dyn std::error::Error>> {\n    let text = fs::read_to_string(path)?;  // return early on error\n    let port = text.trim().parse()?;\n    Ok(port)\n}\n\nmatch read_port("port.txt") {\n    Ok(p) => println!("{p}"),\n    Err(e) => eprintln!("failed: {e}"),\n}` },
        { label: 'Your own error type', language: 'rust', code: `#[derive(Debug, thiserror::Error)]         // thiserror crate, for libraries\nenum AppError {\n    #[error("user {0} not found")]\n    NotFound(u32),\n    #[error(transparent)]\n    Io(#[from] std::io::Error),            // ? converts it for you\n}\n\nuse anyhow::{Context, Result};             // anyhow crate, for applications\nfn load() -> Result<String> {\n    std::fs::read_to_string("a.toml").context("reading config")\n}`, note: 'unwrap() and expect() crash on error. Keep them for tests and things that truly cannot fail.' },
      ]
    },
    {
      title: 'Collections & Iterators',
      items: [
        { label: 'Vec and HashMap', language: 'rust', code: `use std::collections::{HashMap, HashSet};\n\nlet mut v = vec![3, 1, 2];\nv.push(4);\nv.sort();\nv.sort_by_key(|x| std::cmp::Reverse(*x));\nv.get(99);                                 // None; v[99] would panic\n&v[1..3];\n\nlet mut counts: HashMap<char, u32> = HashMap::new();\nfor c in "hello".chars() {\n    *counts.entry(c).or_insert(0) += 1;\n}\nlet unique: HashSet<_> = v.iter().collect();` },
        { label: 'Iterator chains', language: 'rust', code: `let total: i32 = nums.iter().filter(|n| **n > 0).map(|n| n * n).sum();\nlet names: Vec<String> = users.iter().map(|u| u.name.clone()).collect();\nlet numbers: Result<Vec<i32>, _> = "1 2 x".split(' ').map(str::parse::<i32>).collect();  // Err\n\nfor (i, x) in v.iter().enumerate() {}\na.iter().zip(&b);\nv.iter().any(|x| *x > 2); v.iter().max(); v.iter().position(|x| *x == 2);\nv.iter().fold(0, |acc, x| acc + x);\nv.chunks(2); v.windows(2);\n// iter() borrows, iter_mut() borrows to change, into_iter() takes ownership` },
        { label: 'Closures', language: 'rust', code: `let add = |a, b| a + b;\nlet name = String::from("Ada");\nlet greet = move || println!("hi {name}");  // takes ownership of name\n\nfn apply(f: impl Fn(i32) -> i32) -> i32 { f(2) }\nfn adder(n: i32) -> impl Fn(i32) -> i32 { move |x| x + n }` },
      ]
    },
    {
      title: 'Traits & Generics',
      items: [
        { label: 'Define and use traits', language: 'rust', code: `trait Area {\n    fn area(&self) -> f64;\n    fn describe(&self) -> String { format!("area {}", self.area()) }  // default\n}\nstruct Square(f64);\nimpl Area for Square { fn area(&self) -> f64 { self.0 * self.0 } }\n\nfn show(x: &impl Area) { println!("{}", x.describe()); }\nfn largest<T: PartialOrd + Copy>(items: &[T]) -> T {\n    let mut best = items[0];\n    for &i in items { if i > best { best = i; } }\n    best\n}\nlet mixed: Vec<Box<dyn Area>> = vec![Box::new(Square(2.0))];  // different types together` },
        { label: 'Common traits to implement', language: 'rust', code: `use std::fmt;\n\nimpl fmt::Display for Square {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result { write!(f, "[{}]", self.0) }\n}\nimpl From<f64> for Square { fn from(side: f64) -> Self { Square(side) } }\nlet s: Square = 3.0.into();\n\nstruct Countdown(u32);\nimpl Iterator for Countdown {\n    type Item = u32;\n    fn next(&mut self) -> Option<u32> {\n        if self.0 == 0 { return None; }\n        self.0 -= 1;\n        Some(self.0)\n    }\n}` },
      ]
    },
    {
      title: 'Concurrency & Async',
      items: [
        { label: 'Threads and channels', language: 'rust', code: `use std::sync::mpsc;\nuse std::thread;\n\nlet (tx, rx) = mpsc::channel();\nfor id in 0..3 {\n    let tx = tx.clone();\n    thread::spawn(move || tx.send(id * 10).unwrap());\n}\ndrop(tx);                       // so the loop below can end\nfor value in rx { println!("{value}"); }\n\nlet data = vec![1, 2, 3];\nthread::scope(|s| { s.spawn(|| println!("{data:?}")); });  // may borrow` },
        { label: 'Share data: Arc and Mutex', language: 'rust', code: `use std::sync::{Arc, Mutex};\nuse std::thread;\n\nlet total = Arc::new(Mutex::new(0));       // Arc: shared by threads, Mutex: one at a time\nlet mut handles = vec![];\nfor i in 1..=4 {\n    let total = Arc::clone(&total);        // another owner, not a copy of the data\n    handles.push(thread::spawn(move || {\n        let mut n = total.lock().unwrap(); // waits for its turn\n        *n += i;\n    }));                                   // unlocks when n is dropped\n}\nfor h in handles { h.join().unwrap(); }\nprintln!("{}", *total.lock().unwrap());    // 10`, note: 'Hold a lock for as short a time as possible. For lots of reading and little writing, use RwLock.' },
        { label: 'Tokio', language: 'rust', code: `#[tokio::main]\nasync fn main() -> anyhow::Result<()> {\n    let (a, b) = tokio::try_join!(fetch("/a"), fetch("/b"))?;   // together\n    let task = tokio::spawn(async move { a.len() + b.len() });\n    println!("{}", task.await?);\n    tokio::time::timeout(std::time::Duration::from_secs(5), fetch("/c")).await??;\n    Ok(())\n}\nasync fn fetch(path: &str) -> anyhow::Result<String> {\n    Ok(reqwest::get(format!("https://example.com{path}")).await?.text().await?)\n}` },
      ]
    },
    {
      title: 'Cargo, Modules & Tests',
      items: [
        { label: 'Cargo', language: 'bash', code: `cargo new app            # --lib for a library\ncargo add serde --features derive\ncargo check              # fast: type errors only\ncargo run -- --port 80   # arguments after --\ncargo build --release\ncargo test name_part\ncargo clippy             # better code suggestions\ncargo fmt\ncargo doc --open` },
        { label: 'Modules', language: 'rust', code: `// src/main.rs\nmod db;                      // loads src/db.rs or src/db/mod.rs\nuse db::{connect, Pool};\nuse crate::db::models::User;\n\n// src/db.rs\npub mod models;              // src/db/models.rs\npub struct Pool;\npub fn connect() -> Pool { Pool }   // private unless marked pub` },
        { label: 'Tests', language: 'rust', code: `#[cfg(test)]\nmod tests {\n    use super::*;\n\n    #[test]\n    fn adds() { assert_eq!(add(1, 2), 3); }\n\n    #[test]\n    #[should_panic(expected = "divide")]\n    fn rejects_zero() { divide(1, 0); }\n}` },
        { label: 'Serde JSON', language: 'rust', code: `use serde::{Deserialize, Serialize};\n\n#[derive(Serialize, Deserialize, Debug)]\n#[serde(rename_all = "camelCase")]\nstruct Item {\n    item_id: u32,\n    #[serde(default)]\n    tags: Vec<String>,\n}\nlet item: Item = serde_json::from_str(r#"{"itemId": 1}"#)?;\nlet text = serde_json::to_string_pretty(&item)?;` },
      ]
    },
  ]
}

export default rust
