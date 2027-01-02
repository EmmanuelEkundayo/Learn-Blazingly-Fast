"""
74. Search a 2D Matrix
level: medium
pattern: Binary Search
slug: search-a-2d-matrix
tags: matrix
lessons: binary-search
task: In a table every row is sorted, and each row starts with a number larger than the last one of the row above. Decide whether a target is in it, in logarithmic time.
idea: Read row after row and you have one long sorted list. Search that list and translate a position back: the row is position // width, the column is position % width.
eli5: A book with many pages is still one long text. Sentence number 437 is on page 4, line 37; you can find it without tearing out the pages.
time: O(log(rows · columns))
space: O(1)
brute: Look at every cell. | O(rows · columns) | O(1)
spot: The whole table is sorted in reading order | You can compute a cell from a single number
trap: Divide by the number of columns, not rows | If only rows and columns are sorted separately (problem 240), this does not work
hint: Write the rows behind each other. What do you get? | Which row and column belong to position 7 in a table with 4 columns?
"""
def search_matrix(matrix, target):
    height, width = len(matrix), len(matrix[0])
    low, high = 0, height * width - 1  #: Treat the table as one sorted list with positions 0 to {high}.
    while low <= high:
        mid = (low + high) // 2
        r, c = mid // width, mid % width  #_ mid // width, mid % width #: Position {mid} is row {r}, column {c}. There we find {matrix[r][c]}.
        if matrix[r][c] == target:
            return True
        if matrix[r][c] < target:
            low = mid + 1  #: {matrix[r][c]} is below {target}. Drop everything up to here.
        else:
            high = mid - 1  #_ mid - 1 #: {matrix[r][c]} is above {target}. Drop everything from here on.
    return False

# view: grid(matrix, hot=(r, c) if r is not None else None, seen=[(p // width, p % width) for p in range(low, high + 1)]), show(target=target, low=low, high=high)
# demo: search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 16)
# test: search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3) is True
# test: search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13) is False
# test: search_matrix([[1]], 1) is True
