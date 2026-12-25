/**
 * Playground languages. `id` is also the Monaco language id.
 * `download` is what the first run fetches (the browser caches it afterwards).
 * `copyOnly` languages have no in-browser runtime.
 */
export const playgroundLanguages = [
  {
    id: 'python',
    name: 'Python',
    starter: 'print("Hello, Learn Blazingly Fast World!")',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    starter: 'console.log("Hello, Learn Blazingly Fast World!");',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    starter: 'const greet = (name: string): string => `Hello, ${name}!`;\n\nconsole.log(greet("Learn Blazingly Fast World"));',
  },
  {
    id: 'sql',
    name: 'SQL',
    download: 'under 1 MB',
    starter: `-- SQLite. Every run starts with an empty database.
CREATE TABLE learners (name TEXT, streak INTEGER);
INSERT INTO learners VALUES ('Ada', 12), ('Grace', 30), ('Linus', 4);

SELECT name, streak FROM learners ORDER BY streak DESC;`,
  },
  {
    id: 'c',
    name: 'C',
    download: 'about 21 MB',
    starter: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello World\\n");\n    return 0;\n}',
  },
  {
    id: 'cpp',
    name: 'C++',
    download: 'about 21 MB',
    starter: '#include <iostream>\n\nint main() {\n    std::cout << "Hello World" << std::endl;\n    return 0;\n}',
  },
  {
    id: 'ruby',
    name: 'Ruby',
    download: 'about 7 MB',
    starter: 'puts "Hello, Learn Blazingly Fast World!"',
  },
  {
    id: 'lua',
    name: 'Lua',
    download: 'under 1 MB',
    starter: 'print("Hello, Learn Blazingly Fast World!")',
  },
  {
    id: 'java',
    name: 'Java',
    copyOnly: true,
    starter: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello World");\n  }\n}',
  },
];

export const getPlaygroundLanguage = (id) => playgroundLanguages.find((l) => l.id === id);
