"""
Autocomplete
level: medium
group: Search & location
tags: typeahead, google-suggest, trie, top-k
lessons: system-design-search-autocomplete, trie, prefix-cache
related: web-crawler, leaderboard, distributed-cache
task: After each letter in the search box, show the five most popular searches that start with it, before the next letter is typed.
idea: There is no time to search. Work out the answer for every beginning of a word in advance and keep it in memory. Then a request is just one lookup.
eli5: A waiter who knows that most people who say "co" want coffee doesn't wait for the end of the word.
time: Under 100 ms, most of it travel time
space: 4 GB in memory
must: Five suggestions for each beginning | Most popular first | New trends show up
should: Faster than people type | Small typing mistakes don't matter | No offensive suggestions
math: Requests | 5 B searches a day × 6 letters ÷ 86,400 seconds | ≈ 350 k/s
math: After caching | 350 k/s × 10 % | 35 k/s
math: Memory | 20 M beginnings × 5 suggestions × 40 bytes | 4 GB
api: GET /suggest?q=cof | Five texts. Browsers may keep the answer for an hour
store: suggestions | beginning → five texts | In memory, as a trie or a hash table. Replaced as a whole
store: searches | text, hour, count | The raw material, collected in batches
deep: The list in every node | In a trie, all words below "co" could be thousands. So each node keeps its best five. Reading then takes as many steps as there are letters.
deep: Keeping it fresh | A job counts searches every hour and builds a new table next to the old one. Then it switches over in one step. Trends of the last minutes come from a small extra table.
deep: Fewer requests | Wait 50 ms after a key press, ask only if there was no other one, and keep answers in the browser. "co" is the same for everybody, so a CDN can answer it.
deep: Dividing the data | By first letter alone, "s" would be far too full and "x" empty. Divide by measured load, for example "sa" to "sm" on one machine.
choice: Answering | Worked out in advance | Searched on demand | The letters come faster than any search
choice: Updates | A new table every hour | A change for each search | Counting 60,000 searches a second into the trie would slow down reading
choice: Counting | A sample of 1 in 100 | Every search | Only the order matters, and it stays the same
ask: How do suggestions become personal? | Mix in the user's own last searches. They are few and can stay in the browser.
ask: How do you handle typing mistakes? | If a beginning has few results, look up similar ones with one letter changed, and show their suggestions.
ask: How do you remove an offensive suggestion at once? | Filter against a block list right before answering, and leave it out when the next table is built.
spot: Answers while typing | The same questions from everyone | The best few out of very many
trap: Searching a database with LIKE 'co%' for each letter | Answers that arrive late and replace newer ones on the screen | Showing something just because a few people searched it a thousand times
hint: For the word "tea", which beginnings are there? | Sort by count first. Words added first are then the most popular, so stop after five.
prompt: Work out the suggestions in advance. Fill in the blanks so every test passes.
node: user:Typing@0,1
node: globe:CDN@1.2,1
node: server:Suggest API@2.4,1
node: zap:Beginnings|in memory@3.6,1
node: inbox:Searches@1.2,2.4
node: cpu:Hourly job@3.6,2.4
step: 0>1=c :: The first letter. Millions of people have typed it today, so the CDN knows the answer.
step: 1~0=cat,_car,_… +1 :: The suggestions are there before the next key is pressed.
step: 0>1=cof 1>2 2>3=cof 3~2=five_best :: For "cof" a server looks once into its memory. The five best are already waiting there.
step: 2~1 1~0=coffee,_… +0 :: Nothing was searched or sorted: that was done before.
step: 0>4=searched:_coffee_near_me :: The search itself goes into a queue.
step: 4>5=count 5>3=new_table +3 :: Every hour a job counts the searches, builds a new table and swaps it for the old one.
"""
def build(counts, size=5):
    """counts: {text: how often}. Returns the best texts for each beginning."""
    best = {}
    for text in sorted(counts, key=lambda t: (-counts[t], t)):  #_ -counts[t]
        for end in range(1, len(text) + 1):  #_ len(text) + 1
            top = best.setdefault(text[:end], [])
            if len(top) < size:  #_ len(top) < size
                top.append(text)
    return best
# test: build({"tea": 5, "ten": 9})["te"] == ["ten", "tea"]
# test: build({"tea": 5, "ten": 9})["tea"] == ["tea"]
# test: build({"aa": 1, "ab": 2, "ac": 3}, 2)["a"] == ["ac", "ab"]
# test: "x" not in build({"tea": 1})
