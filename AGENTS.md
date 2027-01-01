# For coding assistants and agents

The working guide of this project is [CLAUDE.md](CLAUDE.md). It holds for every assistant, whatever its name. Read it
before you change anything, above all [Rules that must not be broken](CLAUDE.md#rules-that-must-not-be-broken) and
[From a fork to a pull request](CLAUDE.md#from-a-fork-to-a-pull-request).

The shortest version:

```bash
python3 serve.py --no-open     # the game at http://localhost:8197/?test
python3 tools/refresh.py       # after a change in data/, photos or tools/: renews guide/, sitemap.xml, llms.txt
python3 tools/check.py         # finds broken data, links, credits and paths; must end with "No mistakes found."
npx prettier@3 --check .       # is everything formatted?
```

- Plain JavaScript, no build step, no new dependencies, no requests to other websites.
- Never invent a fact or a link. Open the source yourself. What is not known is left out.
- Never change an `id` in the data or the format of the saved game.
- One topic for each pull request, with one line in the imperative as its title. No lines that advertise a tool.
- Ask the person you work for before you publish anything in their name: a push, an issue, a comment, a pull request.
- Say plainly what you could not test.
