"""
71. Simplify Path
level: medium
pattern: Stack
tags: string
lessons: filesystem
task: Shorten an absolute folder path: a single dot means "here", two dots mean "one level up", and repeated slashes count as one.
idea: Split at the slashes and keep the folders you are in on a stack. A name goes one level down (push), two dots go one level up (pop).
eli5: Follow directions through a building: every name is a door you walk through, and ".." means step back out of the last door.
time: O(n)
space: O(n)
brute: Search for /../ and remove it with the folder before it, again and again. | O(n²) | O(n)
spot: There are steps forward and an "undo the last one" | The result is the list of things not undone
trap: ".." at the top level does nothing; do not pop an empty stack | Three dots are an ordinary folder name
hint: What does splitting at "/" give you for "a//b"? | Which operation undoes the last folder?
"""
def simplify_path(path):
    parts, stack = path.split("/"), []
    for i, part in enumerate(parts):
        if part == "..":
            if stack:  #_ stack
                stack.pop()
            here = "/" + "/".join(stack)  #: ".." leaves the last folder. We are in {here}.
        elif part and part != ".":  #_ part != "."
            stack.append(part)  #: Enter the folder {part}.
        else:
            pass  #: {'"." means stay here.' if part == "." else "Nothing between two slashes. Skip it."}
    return "/" + "/".join(stack)  #_ "/".join(stack) #: The stack is the way from the top: /{"/".join(stack)}

# view: row([p or "''" for p in parts], label='parts', i=i), row(stack, top=len(stack) - 1)
# demo: simplify_path("/home//ada/./docs/../code")
# test: simplify_path("/home/") == "/home"
# test: simplify_path("/../") == "/"
# test: simplify_path("/home/user/Documents/../Pictures") == "/home/user/Pictures"
# test: simplify_path("/.../a/../b/c/../d/./") == "/.../b/d"
