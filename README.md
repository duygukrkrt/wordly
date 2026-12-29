# Wordly

A personal app for learning English words with Turkish meanings. You add your own words, and a painted world helps you remember them.

**[Open Wordly](https://duygukrkrt.github.io/wordly/)**

[![The world of Wordly](docs/home.webp)](https://duygukrkrt.github.io/wordly/)

## Start the app

Open [Wordly](https://duygukrkrt.github.io/wordly/) in your browser. There is nothing to install and no account to create.

You can also run it without the website:

1. Click **Code**, then **Download ZIP**, and unpack it.
2. Open `index.html` in your browser.

The app starts empty: every word in it is one you wrote.

## How it works

1. **Add words.** Write the English word and its Turkish meaning at the Explorer's Desk. An example sentence and a group are optional.
2. **Reach your daily goal.** You choose how many words you want each day.
3. **Review the next day.** The app shuffles yesterday's words and asks them both ways. It never mixes two days. If you skip a day, it uses the last day on which you added words.
4. **Repeat what you are not sure of.** These cards are kept in their own pile and return until you know them.
5. **Look back every five days.** All words since the last five-day review are asked again.

| Study a card | Review yesterday's words | Follow your journey |
| --- | --- | --- |
| ![Card Cottage](docs/cards.webp) | ![Memory Garden](docs/garden.webp) | ![Adventure Gate](docs/map.webp) |

## Places

| Place | What you do there |
| --- | --- |
| Magic Library | Find, edit and delete your words |
| Card Cottage | Study cards or play the matching game |
| Memory Garden | Start your reviews |
| Explorer's Desk | Add a new word |
| Adventure Gate | See how far you have travelled |
| Observatory | See your progress by day, week and month |
| Dream Bazaar | Change the daily goal, season, time of day, weather and language |

Every day you reach your goal is one step on the map, and seven steps complete a region. A missed day never takes anything back.

## Your data

Your words are saved in your browser, on your computer. Nobody else can see them, and they are not sent anywhere. Another browser or computer starts with an empty library.

Clearing your browser data also deletes your words, so save a copy from time to time with **Dream Bazaar > Backup**. You can load that copy on another computer.

## Project structure

```
index.html        The page
css/style.css     The look
js/dates.js       Day calculations
js/rules.js       Review, streak and journey rules
js/text.js        All texts in English and Turkish
js/icons.js       Small drawings
js/store.js       Saving and loading
js/screens.js     The HTML of every screen
js/app.js         State, clicks and keys
assets/           Pictures
tests/            Tests for the rules
```

The app is plain HTML, CSS and JavaScript with no dependencies. To run the tests you need [Node.js](https://nodejs.org) 20 or newer:

```
npm test
```

## Pictures

The scenes were made with ChatGPT for this app. They were then enlarged and cleaned with AI tools, so that real buttons could be placed on them.
