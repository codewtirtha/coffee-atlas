# Contributing to Coffee Atlas

Thank you for helping. You do not have to write code: a correction from somebody who knows a country is worth more than
any new feature.

## Report a mistake

Open an [issue](https://github.com/codewtirtha/coffee-atlas/issues/new/choose) and pick the right form:

- **Correction to a country:** a café has closed, a recipe is made differently, a word is wrong. Please add a source: a
  web page, a book, or _I live here and know it_.
- **Something is broken:** say what you did, what happened, and which browser you use.
- **An idea:** say what the player would see and why it makes the atlas better.

## Change something yourself

1. Fork the repository and make a branch, for example `fix-lisbon-cafe`.
2. Start the game with `python3 serve.py` and open <http://localhost:8197/?test>. `?test` keeps a separate saved game, so
   your own progress stays safe.
3. Make the change. There is no build step: reload the page to see it.
4. Go through the [checklist](#checklist) below.
5. Open a pull request. One topic per request, please.

Where things are: [src/README.md](src/README.md) explains the code, [data/README.md](data/README.md) the data,
[assets/README.md](assets/README.md) the pictures.

### Facts

- Every fact needs a source link (`src`) that says what the entry says.
- Write short sentences in your own words. Do not copy text from the source.
- If something is not known, leave the field out. The game copes with missing fields. Never guess.
- Do not collect data from sites that forbid it.

### Pictures

- Photographs need a free licence (public domain, CC0, CC BY or CC BY-SA), the name of the maker and the link to the
  original. Add them to `photos.json` of the country.
- Pictures made with an AI model must be marked as such in `data/paintings.json`.

### Code

- Modern JavaScript modules for current browsers, without new dependencies.
- Format with [Prettier](https://prettier.io/): `npx prettier --write src styles index.html`. The settings are in the
  repository.
- A comment says why, not what. Every module starts with one or two sentences on what it is for.
- Everything visible is drawn small and loaded late. Check that your change does not add to the first page.

### Style and respect

This atlas shows 197 countries to people who live in them. Please keep to these rules:

- The look is an antique atlas: parchment, dark wood, brass, two typefaces, muted colours.
- Show, then tell. Short words, pictures first, longer texts behind a click.
- No coffee beans or coffee fruit as 3D shapes. Coffee appears as a leaf, a paper tag, a heap or a drink.
- Holy buildings are drawn as buildings. No scenes of worship, no portraits of leaders.
- Patterns that are sacred or stand for a rank are never used as decoration.
- War, slavery and colonial rule are told soberly. Plantation scenes of that time show no workers.
- Coats of arms appear only on the card that explains them.

## Checklist

- [ ] The change works in Chrome and in one other browser.
- [ ] It works in a wide window, at tablet size (820 × 1180) and at phone size (390 × 844).
- [ ] The browser console shows no errors.
- [ ] Back, Forward and a reload lead to the same screen.
- [ ] It can be used with the keyboard, and pictures have a text.
- [ ] With _reduced motion_ switched on, nothing important is lost.
- [ ] New facts have a source, new pictures a maker and a licence.

[CLAUDE.md](CLAUDE.md#testing) lists what to try for each part of the game.

## Commit messages

One line in the imperative, up to about 70 characters: `Correct the opening hours of Café Central`. If more needs saying,
leave a blank line and explain why. No advertising lines and no co-author lines for tools.

## Licence of your contribution

By sending a contribution you agree that code is published under the [MIT licence](LICENSE) and texts, data and pictures
under [CC BY-SA 4.0](LICENSE-CONTENT.md), unless you name another free licence for a picture.
