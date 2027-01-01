# Contributing to Coffee Atlas

Thank you for helping. You do not have to write code: a correction from somebody who knows a country is worth more than
any new feature.

- [Ways to help](#ways-to-help)
- [Correct something on the GitHub website](#correct-something-on-the-github-website)
- [Work on your computer](#work-on-your-computer)
- [Working with an AI assistant](#working-with-an-ai-assistant)
- [What happens to your pull request](#what-happens-to-your-pull-request)
- [Facts](#facts)
- [Pictures](#pictures)
- [Code](#code)
- [Style and respect](#style-and-respect)
- [Checklist](#checklist)
- [Licence of your contribution](#licence-of-your-contribution)

## Ways to help

| You want to…                               | Do this                                                                                                         | You need         |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ---------------- |
| report a mistake in a country              | fill in the [correction form](https://github.com/codewtirtha/coffee-atlas/issues/new?template=1-correction.yml) | a GitHub account |
| report that something is broken            | fill in the [bug form](https://github.com/codewtirtha/coffee-atlas/issues/new?template=2-bug.yml)               | a GitHub account |
| suggest something new                      | fill in the [idea form](https://github.com/codewtirtha/coffee-atlas/issues/new?template=3-idea.yml)             | a GitHub account |
| correct a fact, a café or a recipe         | [edit the file on the GitHub website](#correct-something-on-the-github-website)                                 | a browser        |
| change the game, add places or photographs | [work on your computer](#work-on-your-computer)                                                                 | Python 3 and Git |

For a small correction, just send it. For something large, such as a new screen or a new kind of data, open an
[idea](https://github.com/codewtirtha/coffee-atlas/issues/new?template=3-idea.yml) first, so that nobody works for
nothing.

Everybody is expected to follow [the way we treat each other](CODE_OF_CONDUCT.md).

## Correct something on the GitHub website

The facts of each country stand in one text file. You can change it in the browser, without installing anything.

1. Open [data/countries](data/countries) and choose the file of the country. Its name is the two-letter code: `PT.json`
   is Portugal. Or open the page of the country in [the guide](https://codewtirtha.github.io/coffee-atlas/guide/) and click
   _correct it yourself_ at the bottom: it leads to the right file.
2. Click the pencil, _Edit this file_. If GitHub says that you need a fork, let it make one. That is your own copy.
3. Find the entry with Ctrl + F or ⌘ + F and change it. Keep the quotation marks and the commas as they are, and leave
   the `id` alone. Has a café closed for good? Add the line `"closed": true,` and do not delete the entry.
4. If the fact changes, change `src` too: the link to the page that says so.
5. Click _Commit changes…_, write in one line what you did, for example `Correct the opening hours of Café Central`, and
   click _Propose changes_.
6. Click _Create pull request_ and answer the three short questions.

That is all. A check then looks at your file. If it finds a mistake, for example a missing comma, it names the line: edit
the file in your copy again, and the check repeats itself. The maintainer renews the reading pages when your change is
merged.

Did your change not appear? `data/research/` has a second file for each country that adds to the first and corrects it.
Look for the same entry there. [data/README.md](data/README.md) explains every field.

## Work on your computer

You need [Git](https://git-scm.com/downloads), [Python 3.9 or newer](https://www.python.org/downloads/) and a current
browser. The download has about 290 MB, most of it paintings and maps.

### 1. Get your own copy

With the [GitHub CLI](https://cli.github.com/):

```bash
gh repo fork codewtirtha/coffee-atlas --clone
```

Without it: click _Fork_ on [the repository](https://github.com/codewtirtha/coffee-atlas), then clone your fork and tell
Git where the original is.

```bash
git clone https://github.com/<your-name>/coffee-atlas.git
```

```bash
cd coffee-atlas
```

```bash
git remote add upstream https://github.com/codewtirtha/coffee-atlas.git
```

### 2. Make a branch

Start from the newest version, and name the branch after the change.

```bash
git fetch upstream
```

```bash
git switch -c fix-lisbon-cafe upstream/main
```

### 3. Change it and play it

```bash
python3 serve.py --no-open
```

Open <http://localhost:8197/?test>. With `?test` the game keeps a separate saved game, so your own progress stays safe.
There is no build step: change a file, reload the page, done.

Where things are: [src/README.md](src/README.md) explains the code, [data/README.md](data/README.md) the data,
[assets/README.md](assets/README.md) the pictures, and [CLAUDE.md](CLAUDE.md#where-things-are) has a table of what to
find where.

### 4. Renew and check

If you changed something in `data/`, `assets/photos/` or `tools/`, renew the pages that are written from it:

```bash
python3 tools/refresh.py
```

Then let the computer look for mistakes. It takes a few seconds and must end with _No mistakes found_:

```bash
python3 tools/check.py
```

If you have [Node.js](https://nodejs.org/), also format what you wrote. If not, leave it: the check on GitHub tells us.

```bash
npx prettier@3 --write src styles index.html "*.md"
```

Only for changes in the Python tools, with [pipx](https://pipx.pypa.io/):

```bash
pipx run ruff format tools serve.py
```

Go through the [checklist](#checklist) as well. A program cannot see whether a screen looks right.

### 5. Commit and send

Look at what you are about to send, then commit it.

```bash
git status
```

```bash
git add --all
```

```bash
git commit -m "Correct the address of Café A Brasileira"
```

```bash
git push --set-upstream origin fix-lisbon-cafe
```

```bash
gh pr create --web
```

Without the GitHub CLI, open your fork on GitHub after the push: it shows a button _Compare & pull request_.

**Commit messages** are one line in the imperative, up to about 70 characters. If more needs saying, leave a blank line
and explain why. No lines that advertise a tool, and no co-author lines for tools.

## Working with an AI assistant

Assistants are welcome, and the repository is prepared for them: [CLAUDE.md](CLAUDE.md) holds the rules and the map of
the code, and [AGENTS.md](AGENTS.md) leads every other assistant there. What counts is the result, and the person who
sends it answers for it.

- **Say what you know.** "The café Bar X in Porto closed in 2026, here is the article" is a good task. "Improve the data
  of Portugal" is not: it invites inventions.
- **Open every source yourself.** Assistants make up links and facts that sound right. A request with an invented source
  is closed.
- **Read every line before you send it.** If you cannot explain a change, leave it out.
- **Play it.** Tests in the head do not count. Say in the request what you could not check.
- **One topic, one request.** No series of automatic requests, and no comments written by a program without a person
  behind them.

Agents find the technical steps in [CLAUDE.md](CLAUDE.md#from-a-fork-to-a-pull-request).

## What happens to your pull request

1. Three automatic checks run: data and links, formatting, and the licence of every file. Before your first request the
   maintainer has to allow them, so they may start late.
2. The maintainer reads the change, opens the source and plays it. They may ask a question or suggest another wording.
   You change the same branch and push again. The request updates itself.
3. After the merge the change is live within a few minutes at <https://codewtirtha.github.io/coffee-atlas/>. Your name
   stays in the history of the project.

This is a project for the love of it, so an answer can take some days. A polite reminder after two weeks is fine.

## Facts

- Every fact needs a source link (`src`) that says what the entry says.
- Write short sentences in your own words. Do not copy text from the source.
- If something is not known, leave the field out. The game copes with missing fields. Never guess.
- An `id` never changes and never disappears. Saved games and other files refer to it.
- Do not collect data from sites that forbid it.

## Pictures

- **Photographs** need a free licence (public domain, CC0, CC BY or CC BY-SA), the name of the maker and the link to the
  original. All three go into `photos.json` of the country. A photograph you took yourself is very welcome: name the
  licence you choose.
- **Old flags and coats of arms** follow the same rule. Their credits are in `data/flags.json`.
- **Pictures made with an AI model** need no credit. They are listed as such in `data/paintings.json`, so that nobody
  takes them for photographs.
- Nothing from a website, a book or a search engine whose licence you do not know.

## Code

- Modern JavaScript modules for current browsers, without new dependencies and without a build step.
- Format with [Prettier](https://prettier.io/). The settings are in the repository.
- A comment says why, not what. Every module starts with one or two sentences on what it is for.
- Everything visible is drawn small and loaded late. Check that your change does not add to the first page.
- No requests to other websites while playing: no analytics, no web fonts, no CDN.

## Style and respect

This atlas shows 197 countries to people who live in them. Please keep to these rules:

- The look is an antique atlas: parchment, dark wood, brass, two typefaces, muted colours.
- Show, then tell. Short words, pictures first, longer texts behind a click.
- No coffee beans or coffee fruit as 3D shapes. Coffee appears as a leaf, a paper tag, a heap or a drink.
- Holy buildings are drawn as buildings. No scenes of worship, no portraits of leaders.
- Patterns that are sacred or stand for a rank are never used as decoration.
- War, slavery and colonial rule are told soberly. Plantation scenes of that time show no workers.
- Coats of arms appear only on the card that explains them.

## Checklist

For a change in the data, the first three points are enough.

- [ ] `python3 tools/check.py` finds no mistakes.
- [ ] New facts have a source, new photographs a maker, a licence and a link.
- [ ] The changed tab, drink or place looks right in the game.
- [ ] The change works in Chrome and in one other browser, without errors in the console.
- [ ] It works in a wide window, at tablet size (820 × 1180) and at phone size (390 × 844).
- [ ] Back, Forward and a reload lead to the same screen.
- [ ] It can be used with the keyboard, and pictures have a text.
- [ ] With _reduced motion_ switched on, nothing important is lost.

[CLAUDE.md](CLAUDE.md#testing) lists what to try for each part of the game.

## Licence of your contribution

By sending a contribution you agree that code is published under the [MIT licence](LICENSE) and texts, data and pictures
under [CC BY-SA 4.0](LICENSE-CONTENT), unless you name another free licence for a picture. You keep the rights to your
work. Send only what is yours to give, or what its maker has released under a free licence.
