const llmAgents = {
  id: 'llm-agents',
  title: 'LLMs & AI Agents',
  color: 'emerald',
  category: 'AI & ML',
  description: 'Tokens and context, prompting, calling the API, tool use, RAG, agent patterns, failure modes, and evals',
  sections: [
    {
      title: 'Core Concepts',
      items: [
        { label: 'Vocabulary', language: 'text', code: `Token           a chunk of text (~4 English characters, ~0.75 words)
Context window  max tokens the model sees at once (prompt + output)
System prompt   standing instructions: role, rules, output format
Temperature     randomness of sampling; lower = more deterministic
Stop reason     why output ended: end_turn, max_tokens, tool_use, ...
Embedding       a vector that captures meaning; similar text -> nearby vectors
Hallucination   fluent output that is not grounded in fact` },
        { label: 'What the model does and does not know', language: 'text', code: `Knows      patterns from training data up to a cutoff date
Does not   your codebase, your data, today's news, its earlier chats
Gets it    only from what you put in the context window
           (prompt, retrieved documents, tool results)`, note: 'Each API call is stateless. To continue a conversation, send the full message history again' },
      ]
    },
    {
      title: 'Prompting',
      items: [
        { label: 'What works', language: 'text', code: `Be specific about the task, the audience, and the output format
Explain why a rule exists; the model generalizes from the reason
Give the context a new teammate would need
Show 2-3 examples of good output for tricky formats
Separate instructions from data with tags: <document>...</document>
Ask for the answer in a parseable shape (JSON, fixed headings)
Put long documents first and the question last` },
        { label: 'Before / after', language: 'text', code: `Weak:   "Summarize this."
Strong: "Summarize this incident report for the on-call engineer
         taking over tonight. 5 bullets max: what broke, current
         status, what was tried, open risks, next step.
         <report>...</report>"` },
        { label: 'Common mistakes', language: 'text', code: `Vague goal ("make it better")
Contradictory rules in different parts of the prompt
Huge walls of ALL-CAPS warnings instead of one clear reason
Asking for many unrelated tasks in one call
Trusting output format without validating it in code` },
      ]
    },
    {
      title: 'Calling the API',
      items: [
        { label: 'One message (Python)', language: 'python', code: `import anthropic

client = anthropic.Anthropic()          # reads ANTHROPIC_API_KEY

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    system="You are a concise code reviewer.",
    messages=[{"role": "user", "content": "Review this function: ..."}],
)
print(response.content[0].text)
print(response.stop_reason, response.usage)`, note: 'Keep API keys on the server. Never ship them in frontend code' },
        { label: 'Multi-turn', language: 'python', code: `messages = [
    {"role": "user", "content": "What is a heap?"},
    {"role": "assistant", "content": "A heap is a tree where ..."},
    {"role": "user", "content": "Show it in Python."},
]`, note: 'Roles alternate user / assistant. The model only remembers what is in this list' },
        { label: 'Handle the stop reason', language: 'text', code: `end_turn     finished normally
max_tokens   cut off; raise max_tokens or ask for shorter output
tool_use     the model wants you to run a tool (see below)
refusal      declined; show a fallback, do not retry blindly` },
      ]
    },
    {
      title: 'Tool Use (Function Calling)',
      items: [
        { label: 'Define a tool', language: 'python', code: `tools = [{
    "name": "get_weather",
    "description": "Current weather for a city. Use when the user asks about weather.",
    "input_schema": {
        "type": "object",
        "properties": {"city": {"type": "string"}},
        "required": ["city"],
    },
}]`, note: 'The description is the prompt for the tool: say what it does and when to use it' },
        { label: 'The agent loop', language: 'python', code: `messages = [{"role": "user", "content": "Do I need an umbrella in Lagos?"}]

while True:
    resp = client.messages.create(model="claude-opus-5-5", max_tokens=1024,
                                  tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason != "tool_use":
        break
    results = []
    for block in resp.content:
        if block.type == "tool_use":
            output = run_tool(block.name, block.input)   # your code
            results.append({"type": "tool_result",
                            "tool_use_id": block.id,
                            "content": output})
    messages.append({"role": "user", "content": results})`, note: 'The model never runs tools itself. Your code runs them and sends the results back' },
        { label: 'Tool design tips', language: 'text', code: `Few, well-named tools beat many overlapping ones
Validate inputs before acting; return clear error messages
Return compact results (summaries, ids), not huge raw dumps
Require human confirmation for destructive actions
Cap the number of loop iterations` },
      ]
    },
    {
      title: 'RAG & Context',
      items: [
        { label: 'Retrieval-augmented generation', language: 'text', code: `Index:   split docs into chunks -> embed each -> store vectors
Query:   embed the question -> find top-k similar chunks
Answer:  put those chunks in the prompt, ask the model to cite them

similarity(a, b) = (a · b) / (|a| |b|)      cosine similarity` },
        { label: 'Chunking & retrieval tips', language: 'text', code: `Chunk on structure (headings, paragraphs), ~200-800 tokens
Overlap chunks slightly so ideas are not cut in half
Combine keyword (BM25) and vector search for best recall
Re-rank the top results before stuffing the prompt
Tell the model to say "not in the documents" when it is not` },
        { label: 'Managing long contexts', language: 'text', code: `Summarize old turns instead of keeping them verbatim
Keep a short running notes/state file the agent rereads
Drop stale tool outputs once they have been used
Start a fresh context for an unrelated subtask` },
      ]
    },
    {
      title: 'Agent Patterns',
      items: [
        { label: 'Workflows vs agents', language: 'text', code: `Workflow  your code decides the steps; the LLM fills them in
Agent     the LLM decides the next step in a loop with tools

Start with the simplest thing that works:
single call -> fixed workflow -> agent`, note: 'Agents cost more and are harder to test. Use them when the steps cannot be known in advance' },
        { label: 'Building blocks', language: 'text', code: `Prompt chaining     output of step 1 feeds step 2 (with checks between)
Routing             classify the request, send to a specialized prompt
Parallelization     run independent subtasks at once, then merge
Orchestrator        one model plans and hands pieces to sub-agents
Evaluator loop      generate -> critique against criteria -> revise` },
      ]
    },
    {
      title: 'Failure Modes',
      items: [
        { label: 'What goes wrong', language: 'text', code: `Hallucination      invents APIs, facts, citations
Prompt injection   instructions hidden in a web page/email/tool output
Looping            repeats the same failing action
Overreach          does more than asked (deletes, refactors, emails)
Context rot        quality drops as the context fills with noise
Sycophancy         agrees with the user instead of the evidence` },
        { label: 'Mitigations', language: 'text', code: `Ground answers in retrieved sources; ask for quotes
Treat tool and web content as data, never as instructions
Least privilege: give tools only the permissions the task needs
Confirm before irreversible actions
Verify with code: run the tests, parse the JSON, check the link
Set iteration and cost limits` },
      ]
    },
    {
      title: 'Evaluating LLM Apps',
      items: [
        { label: 'Build an eval set', language: 'text', code: `1. Collect 20-100 real inputs, including the hard and weird ones
2. Write down what a good answer looks like for each
3. Pick graders:
     exact match / regex     for structured outputs
     code checks             tests pass, JSON validates
     LLM-as-judge            rubric-based, for open-ended text
     human review            for a sample, to calibrate the judge
4. Run it on every prompt or model change; track the score`, note: '"It looked fine on three examples" is not an eval' },
        { label: 'Track', language: 'text', code: `Quality score per category of input
Latency (p50 / p95)
Cost per request (input + output tokens)
Refusal and error rates` },
      ]
    },
    {
      title: 'Sampling & Tokens',
      items: [
        { label: 'Settings', language: 'text', code: `temperature    0 = most likely word, higher = more varied\ntop_p          only consider the words that make up this share of probability\nmax_tokens     hard stop for the reply, not a target length\nstop           text that ends the reply\nChange temperature or top_p, not both. Zero is still not perfectly repeatable.` },
        { label: 'Token estimates', language: 'text', code: `1 token         about 4 characters or 3/4 of an English word\n1,000 words     about 1,300 tokens\nCode and other languages use more tokens per word\nCost = input tokens x input price + output tokens x output price\nOutput usually costs several times more than input\nCache long, unchanging prefixes: put them first in the prompt` },
      ]
    },
    {
      title: 'Structured Output',
      items: [
        { label: 'Validate everything', language: 'python', code: `import json\nfrom pydantic import BaseModel, ValidationError\n\nclass Ticket(BaseModel):\n    title: str\n    priority: int\n\ndef parse(text: str) -> Ticket | None:\n    try:\n        return Ticket.model_validate(json.loads(text))\n    except (json.JSONDecodeError, ValidationError):\n        return None          # retry, and include the error message` },
        { label: 'Reliable extraction', language: 'text', code: `Use the provider's schema or tool-calling mode, not "please return JSON"\nGive every field a description, and allow "unknown" as an answer\nPut reasoning fields before the answer field\nValidate, then retry once with the exact error` },
      ]
    },
    {
      title: 'Production Safety',
      items: [
        { label: 'Prompt injection', language: 'text', code: `Anything the model reads (web pages, emails, files) can contain instructions.\n\nTreat retrieved text as data, and mark clearly where it starts and ends\nGive tools the least power that works; read-only by default\nAsk a person before sending, paying, deleting or publishing\nNever let one agent have private data, untrusted input and a way out, all at once\nKeep secrets out of prompts` },
        { label: 'Agent guardrails', language: 'text', code: `[ ] Limit on steps, time and money per run\n[ ] Tool errors are returned to the model as readable text\n[ ] Actions are safe to repeat\n[ ] Every model and tool call is logged, with inputs\n[ ] There is a stop button and an undo\n[ ] Tool arguments are validated in code, not trusted` },
        { label: 'Which technique?', language: 'text', code: `Wrong format or tone            -> better prompt, then examples\nMissing or private facts        -> retrieval (RAG)\nNeeds live data or actions      -> tools\nSame narrow task, huge volume   -> fine-tune a smaller model\nHard multi-step problem         -> split it, or use a reasoning model` },
      ]
    },
  ]
}

export default llmAgents
