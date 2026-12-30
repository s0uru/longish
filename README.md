<div align="center">

# Longish

**How long is an elephant pregnant?**<br>
A daily guessing game about how long things take, on a tear-off calendar.

### [▶ Play in your browser](https://s0uru.github.io/longish/)

[![A large calendar with today's date in front of flying calendar pages, and a cat that sleeps on top](docs/start.jpg)](https://s0uru.github.io/longish/)

</div>

## How to play

Type a number, pick the unit from seconds to years, and lock it in. The pages are torn off until the answer is there.

| Your guess | The answer |
| :---: | :---: |
| ![The question about the elephant, and a guess of 20 months](docs/guess.jpg) | ![It is 22 months, and the guess was 9% too short](docs/answer.jpg) |

- There are 10 new questions every day, the same for everyone, and never two of the same kind
- The closer your guess, the more points you get, up to 100 for each question
- At the end, every answer has a link to its page on Wikipedia
- Your result can be shared as colored signs, without giving away the answers
- Playing every day builds a streak

## Every theme has its own picture

| Space | History |
| :---: | :---: |
| ![A planet with a ring, the Earth and a rocket](docs/space.jpg) | ![Castles, pyramids and towers at sunset](docs/history.jpg) |
| **Films and music** | **Sport and trips** |
| ![Stage lights, notes and the bars of an equalizer](docs/stage.jpg) | ![A boat on the sea and a hot air balloon](docs/travel.jpg) |

- The colors of the page and everything behind it change with the question
- The cat sleeps on the calendar, and wakes up after a good guess
- It is the same cat as in [Guesscii](https://github.com/s0uru/guesscii), [Hundredish](https://github.com/s0uru/hundredish), [Heavyish](https://github.com/s0uru/heavyish) and [Farish](https://github.com/s0uru/farish)

## Run it yourself

You need [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm run dev
```

Then open the address shown in the terminal.

## How it works

1. The picture of the theme is painted on a canvas with plain shapes, 40 times a second.
2. A WebGL shader turns it into characters, like in the other games.
3. The calendar is normal HTML on top of it, and the falling pages are CSS animations.
4. The cat is painted on a small canvas of its own, so that its tail can hang over the page.

Made with React, TypeScript and Vite, without any game or graphics library.

<details>
<summary>Project structure</summary>

| File | Purpose |
| --- | --- |
| `src/list-1.ts`, `src/list-2.ts`, `src/list-3.ts` | The questions |
| `src/questions.ts` | Reads the lists |
| `src/daily.ts` | The questions of each day |
| `src/theme.ts` | The theme and the color of a question |
| `src/say.ts` | Writes a time in words |
| `src/sheet.ts` | The pages between the guess and the answer |
| `src/score.ts` | The points for a guess |
| `src/record.ts` | Saves today's game, the streak and the best score |
| `src/share.ts` | The result in colored signs |
| `src/scenery.ts` | What moves behind the calendar |
| `src/printer.ts` | The shader |
| `src/cat.ts` | The cat |
| `src/stage.ts` | What the game tells the background and the cat |
| `src/Backdrop.tsx`, `src/PanelCat.tsx` | Show the background and the cat |
| `src/Calendar.tsx` | The calendar |
| `src/App.tsx`, `src/Round.tsx`, `src/Results.tsx` | The screens |
| `scripts/check.ts` | Compares the answers with Wikipedia |
| `scripts/days.ts` | Makes sure that no day asks the same thing twice |

</details>

### Adding a question

Add a line to one of the lists: the end of the question, the time or two dates, and the page on Wikipedia. This also changes the questions of every day.

`npm run check` looks for every answer on Wikipedia and prints those that it cannot find.
