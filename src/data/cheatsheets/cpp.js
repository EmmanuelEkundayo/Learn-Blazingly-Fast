const cpp = {
  id: 'cpp',
  title: 'C++',
  color: 'blue',
  category: 'Languages',
  description: 'Systems programming, memory management, STL, and modern C++ features',
  sections: [
    {
      title: 'Basic Syntax',
      items: [
        { label: 'Hello World', language: 'cpp', code: `#include <iostream>\n\nint main() {\n  std::cout << "Hello, World!" << std::endl;\n  return 0;\n}`, note: 'std::endl both inserts a newline and flushes the buffer' },
        { label: 'Variable Types', language: 'cpp', code: `int a = 10;           // 4 bytes\ndouble b = 10.5;      // 8 bytes\nchar c = 'A';         // 1 byte\nbool d = true;        // 1 byte\nfloat e = 1.5f;       // 4 bytes`, note: 'Suffix f represents a float literal; otherwise it defaults to double' },
        { label: 'Constants', language: 'cpp', code: `const int MAX = 100;     // run-time constant\nconstexpr int SIZE = 10; // compile-time constant\n#define PI 3.14          // preprocessor macro`, note: 'Prefer constexpr over const or #define for compile-time constants' },
        { label: 'Input / Output', language: 'cpp', code: `int age;\nstd::cout << "Enter age: ";\nstd::cin >> age;\nstd::cerr << "Error!";    // unbuffered error output\nstd::clog << "Log!";      // buffered log output` },
      ]
    },
    {
      title: 'Control Flow',
      items: [
        { label: 'If / Else', language: 'cpp', code: `if (x > 0) {\n  // do A\n} else if (x < 0) {\n  // do B\n} else {\n  // do C\n}`, note: 'C++17 allows init-statements in if: if (int x = get(); x > 0)' },
        { label: 'Switch Case', language: 'cpp', code: `switch (value) {\n  case 1:\n    // do 1\n    break;\n  case 2:\n    // do 2\n    [[fallthrough]];\n  default:\n    // default\n}`, note: 'fallthrough attribute explicitly tells the compiler and other devs that missing break is intentional' },
        { label: 'Loops', language: 'cpp', code: `for (int i = 0; i < 10; ++i) cout << i << ' ';\n\nint n = 3;\nwhile (n > 0) --n;\ndo { ++n; } while (n < 3);     // always runs at least once\n\n// Range-based for (C++11)\nvector<int> vec = {1, 2, 3};\nfor (const auto& x : vec) cout << x;   // look only\nfor (auto& x : vec) x *= 2;            // change in place`, note: 'Range-based for is preferred for iterating over STL containers' },
        { label: 'Ternary Operator', language: 'cpp', code: `int max = (a > b) ? a : b;` }
      ]
    },
    {
      title: 'Functions',
      items: [
        { label: 'Declaration', language: 'cpp', code: `int add(int a, int b);              // prototype\n\nint add(int a, int b) {             // definition\n  return a + b;\n}` },
        { label: 'Default Arguments', language: 'cpp', code: `void print(string msg = "None");`, note: 'Default values must be at the end of the parameter list' },
        { label: 'Overloading', language: 'cpp', code: `int add(int a, int b);\ndouble add(double a, double b);`, note: 'Functions can have the same name if they have different parameter types or counts' },
        { label: 'Lambda Functions (C++11)', language: 'cpp', code: `auto sum = [](int a, int b) { return a + b; };\n\n// With capture\nint x = 10;\nauto add_x = [x](int a) { return a + x; };`, note: '[=] captures all by value, [&] captures all by reference' }
      ]
    },
    {
      title: 'Pointers & References',
      items: [
        { label: 'Pointers', language: 'cpp', code: `int x = 10;\nint* ptr = &x;     // address of x\n*ptr = 20;         // dereference (change x to 20)\nptr = nullptr;     // null pointer (C++11)`, note: 'nullptr is safer than NULL or 0 in modern C++' },
        { label: 'References', language: 'cpp', code: `int x = 10;\nint& ref = x;      // ref is an alias for x\nref = 30;          // x is now 30`, note: 'References cannot be null and must be initialized when declared' },
        { label: 'Pass by Reference', language: 'cpp', code: `void update(int& val) { val += 10; }              // changes the caller's variable\nvoid print(const string& s) { cout << s << '\\n'; }   // no copy, no changes\n\nint score = 5;\nupdate(score);   // score is 15`, note: 'Pass by const reference to avoid unnecessary copying of large objects' },
        { label: 'Smart Pointers (C++11)', language: 'cpp', code: `#include <memory>\n\nstd::unique_ptr<int> u = std::make_unique<int>(10);\nstd::shared_ptr<int> s = std::make_shared<int>(20);\nstd::weak_ptr<int> w = s;`, note: 'Modern C++: prefer smart pointers over raw pointers to avoid memory leaks' }
      ]
    },
    {
      title: 'Classes & Objects',
      items: [
        { label: 'Class definition', language: 'cpp', code: `class Rectangle {\nprivate:\n  int width, height;\npublic:\n  Rectangle(int w, int h) : width(w), height(h) {}  // init list\n  int getArea() const { return width * height; }\n};`, note: 'Classes default to private access; structs default to public' },
        { label: 'Constructors', language: 'cpp', code: `Rectangle r(10, 5);         // stack allocation\nRectangle* pr = new Rectangle(10, 5); // heap allocation` },
        { label: 'Rule of Three/Five', language: 'cpp', code: `// If you define one, you likely need all:\n~MyClass();                  // Destructor\nMyClass(const MyClass&);      // Copy Constructor\noperator=(const MyClass&);    // Copy Assignment\nMyClass(MyClass&&);           // Move Constructor (C++11)\noperator=(MyClass&&);         // Move Assignment (C++11)` },
        { label: 'this pointer', language: 'cpp', code: `this->width = w;` }
      ]
    },
    {
      title: 'Inheritance & Poly',
      items: [
        { label: 'Inheritance', language: 'cpp', code: `class Square : public Rectangle {\npublic:\n  Square(int s) : Rectangle(s, s) {}\n};`, note: 'public inheritance is the standard for "is-a" relationships' },
        { label: 'Virtual Functions', language: 'cpp', code: `class Shape {\npublic:\n  virtual void draw() const { cout << "shape\\n"; }\n  virtual double area() const = 0;   // pure virtual: subclasses must write it\n  virtual ~Shape() = default;        // needed when deleting through a base pointer\n};`, note: 'Always make destructors virtual in base classes if you use polymorphism' },
        { label: 'Pure Virtual / Interface', language: 'cpp', code: `virtual void draw() = 0;`, note: 'A class with at least one pure virtual function is "abstract"' },
        { label: 'override / final (C++11)', language: 'cpp', code: `class Circle : public Shape {\npublic:\n  void draw() const override { cout << "circle\\n"; }   // error if it matches nothing\n  double area() const final { return 3.14 * r * r; }   // subclasses can't change it\nprivate:\n  double r = 1;\n};`, note: 'override ensures you are actually overriding a base function; final prevents further overrides' }
      ]
    },
    {
      title: 'Standard Template Library (STL)',
      items: [
        { label: 'std::vector - dynamic array', language: 'cpp', code: `#include <vector>\n\nvector<int> v = {1, 2, 3};\nv.push_back(4);\nv.pop_back();\nsize_t s = v.size();` },
        { label: 'std::map - associative array', language: 'cpp', code: `#include <map>\n\nmap<string, int> ages;\nages["Alice"] = 25;\nif (ages.count("Bob")) cout << ages["Bob"];\nauto it = ages.find("Alice");\nif (it != ages.end()) cout << it->second;   // 25\n// Careful: ages["Eve"] adds Eve with 0` },
        { label: 'std::unordered_map - hash table', language: 'cpp', code: `#include <unordered_map>\n\nunordered_map<int, string> map;`, note: 'O(1) average time complexity for access, compared to O(log n) for std::map' },
        { label: 'std::set - unique elements', language: 'cpp', code: `#include <set>\n\nset<int> s; s.insert(10);` },
        { label: 'std::stack / std::queue', language: 'cpp', code: `stack<int> st; st.push(1); st.pop();\nqueue<int> q; q.push(1); q.pop();` }
      ]
    },
    {
      title: 'Memory Management',
      items: [
        { label: 'new and delete', language: 'cpp', code: `int* p = new int(10);\ndelete p;\n\nint* arr = new int[10];\ndelete[] arr;`, note: 'Always match new with delete, and new[] with delete[]' },
        { label: 'RAII', language: 'cpp', code: `// Resource Acquisition Is Initialization\n// Manage resources in constructors/destructors\n// std::lock_guard, std::unique_ptr are RAII wrappers` },
        { label: 'Stack vs Heap', language: 'cpp', code: `int stackVar = 10;           // automatic memory\nint* heapVar = new int(10);  // manual memory` },
        { label: 'Memory alignment', language: 'cpp', code: `alignas(16) char buffer[1024];` }
      ]
    },
    {
      title: 'Modern C++ Features',
      items: [
        { label: 'auto keyword', language: 'cpp', code: `auto x = 10;           // int\nauto& y = x;          // int&`, note: 'auto deduces the type from the initializer' },
        { label: 'Structured Bindings (C++17)', language: 'cpp', code: `pair<int, string> myPair = {1, "one"};\nauto [number, word] = myPair;\n\nmap<string, int> ages = {{"Ada", 36}, {"Bob", 41}};\nfor (const auto& [name, age] : ages) cout << name << ": " << age << '\\n';` },
        { label: 'Optional (C++17)', language: 'cpp', code: `#include <optional>\n\nstd::optional<int> getVal(bool s) {\n  if (s) return 42;\n  return std::nullopt;\n}` },
        { label: 'String View (C++17)', language: 'cpp', code: `#include <string_view>\n\nvoid print(std::string_view sv);`, note: 'Non-owning reference to a string; efficient as it avoids allocation' }
      ]
    },
    {
      title: 'Algorithms & Ranges',
      items: [
        { label: 'The algorithm header', language: 'cpp', code: `#include <algorithm>\n#include <numeric>\n\nstd::sort(v.begin(), v.end());\nstd::sort(v.begin(), v.end(), std::greater<>());\nauto it = std::find(v.begin(), v.end(), 3);          // v.end() when missing\nbool any = std::any_of(v.begin(), v.end(), [](int x) { return x > 9; });\nint sum = std::accumulate(v.begin(), v.end(), 0);    // the 0 sets the type\nauto lo = std::lower_bound(v.begin(), v.end(), 5);   // needs sorted data\nauto [mn, mx] = std::minmax_element(v.begin(), v.end());` },
        { label: 'Erase safely', language: 'cpp', code: `std::erase(v, 3);                                    // C++20\nstd::erase_if(v, [](int x) { return x % 2 == 0; });\nv.erase(std::remove(v.begin(), v.end(), 3), v.end());  // before C++20\n\nfor (auto it = m.begin(); it != m.end(); )\n    it = it->second == 0 ? m.erase(it) : std::next(it);` },
        { label: 'Ranges (C++20)', language: 'cpp', code: `#include <ranges>\n\nstd::ranges::sort(people, {}, &Person::age);         // sort by a member\nfor (int x : v | std::views::filter([](int n) { return n > 0; })\n               | std::views::transform([](int n) { return n * n; })\n               | std::views::take(5))\n    std::cout << x << ' ';` },
        { label: 'Priority queue', language: 'cpp', code: `std::priority_queue<int> maxHeap;\nstd::priority_queue<int, std::vector<int>, std::greater<>> minHeap;\nminHeap.push(3);\nint smallest = minHeap.top();\nminHeap.pop();                                       // returns nothing` },
      ]
    },
    {
      title: 'Templates & Errors',
      items: [
        { label: 'Templates and concepts', language: 'cpp', code: `template <typename T>\nT biggest(T a, T b) { return a > b ? a : b; }\n\ntemplate <std::integral T>            // C++20: clear errors for wrong types\nT half(T n) { return n / 2; }\n\ntemplate <typename... Args>\nvoid print(const Args&... args) { ((std::cout << args << ' '), ...); }` },
        { label: 'Exceptions', language: 'cpp', code: `try {\n    throw std::runtime_error("failed");\n} catch (const std::exception& e) {   // always catch by reference\n    std::cerr << e.what() << '\\n';\n}\nvoid swap(Widget& other) noexcept;    // promise: never throws` },
        { label: 'Move semantics', language: 'cpp', code: `std::vector<int> a{1, 2, 3};\nstd::vector<int> b = std::move(a);    // steals the buffer; don't read a after\n\nclass Buffer {\n    std::unique_ptr<char[]> data;     // members clean up after themselves,\n    size_t size = 0;                  // so no destructor or copy code is needed\n};` },
        { label: 'Expected (C++23)', language: 'cpp', code: `std::expected<int, std::string> parse(std::string_view s) {\n    if (s.empty()) return std::unexpected("empty input");\n    return 42;\n}\nif (auto r = parse("x")) use(*r); else std::cerr << r.error();` },
      ]
    },
    {
      title: 'Threads & Tooling',
      items: [
        { label: 'Threads and locks', language: 'cpp', code: `#include <atomic>\n#include <mutex>\n#include <thread>\n\nstd::mutex m;\nint total = 0;\nstd::atomic<int> hits{0};\n{\n    std::jthread worker([&] {         // C++20: joins by itself\n        std::scoped_lock lock(m);     // unlocks at the end of the block\n        ++total;\n        ++hits;\n    });\n}` },
        { label: 'Compile and check', language: 'bash', code: `g++ -std=c++20 -Wall -Wextra -O2 main.cpp -o app\ng++ -g -fsanitize=address,undefined main.cpp -o app   # finds memory bugs\ncmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build -j\ngdb ./app` },
        { label: 'Undefined behaviour to avoid', language: 'text', code: `Reading past the end of an array or vector      -> v.at(i) checks\nUsing an iterator after push_back moved the data\nReturning a reference or string_view to a local variable\nSigned integer overflow\nReading a variable before it has a value\ndelete on memory from new[] (needs delete[])` },
      ]
    },
  ]
}

export default cpp
