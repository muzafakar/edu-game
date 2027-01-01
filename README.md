# Teman Belajar (Learning Friends)

A number-learning game for children around 4 years old, in Indonesian and English. It needs no reading: everything is pictures, taps and a child-like voice. There are no timers or scores.

| Home | Copy the code | A friend appears | Fill the basket |
|---|---|---|---|
| ![Home screen with a tree house and a button for each game](docs/home.png) | ![Secret door with the code 4 2 and shuffled number keys](docs/door.png) | ![The door is open and a rabbit stands inside](docs/open.png) | ![A monkey asks for 4 bananas and the basket holds 3](docs/feed.png) |

## Play

**[Play it online](https://muzafakar.github.io/edu-game/)**, or open `index.html` in a browser. There is no build step or server. Keep all the files in the same folder.

It works on phones, tablets and computers, in portrait and landscape. It loads nothing from other sites.

### Without internet

After the online version has been opened once and has finished downloading (about 12 MB), it also works offline. To start it like an app, choose "Add to Home Screen" in the phone's browser, then open it from the new icon once while still online.

When the game changes, a device shows the old version one more time while it fetches the new one.

## The games

There are 61 animal friends to meet, each with a favourite snack.

**Secret door** (Pintu rahasia): an animal friend is behind the door. Copy the number code on the sign to open it.

| Level | What the child does |
|---|---|
| 1 | Match one number, 1–3 |
| 2 | Match one number, 1–5 |
| 3 | 2-number code, keys in order |
| 4 | 2-number code, keys shuffled |
| 5 | 3-number code, keys shuffled |
| 6 | 2-number code, 1–9 |
| 7 | 4-number code, 1–9 |
| 8 | The code is only spoken: hear each number and find it |
| 9 | Find the missing number in a row, like 5 ? 7 8 |
| 10 | Remember a 3-number code that hides at the first tap (the speaker button shows it again) |

**Feed the friends** (Beri makan teman): a hungry friend asks for a number of snacks. Put them in the basket, then send it.

| Level | What the child does |
|---|---|
| 1 | Fill the basket with 1–3, the voice counts along |
| 2 | Fill the basket with 1–5, the voice counts along |
| 3 | Fill the basket with 1–5, counting alone |
| 4 | Count the snacks, then pick the number |
| 5 | Fill the basket with 4–9 |
| 6 | Count 4–9 snacks, then pick the number |
| 7 | The basket is already part full: add the rest |
| 8 | First adding: count the snacks on two plates |

**Animal train** (Kereta hewan): the numbered carriages are mixed up. Hook them to the engine in the right order, then send the train off.

| Level | What the child does |
|---|---|
| 1 | Put 3 carriages in order, 1–5 |
| 2 | Put 4 carriages in order, 1–7 |
| 3 | Put 5 carriages in order, 1–9 |
| 4 | Fill the gaps in a train; one carriage doesn't belong |
| 5 | Count backwards |
| 6 | Count by twos; two carriages don't belong |

A round is ten friends, and then everyone goes to sleep (grown-ups can change this to 5, 15 or 20). The level goes up after a good round and down after a hard one.

## Design choices

- **Shape, not position or colour.** Keys get shuffled and all look the same, so the child has to recognise the number itself.
- **No hints.** A wrong try plays a soft sound and never points to the answer. The speaker button repeats the question.

## For grown-ups

On the home screen, hold **"Orang tua: tahan"** (Grown-ups: hold) for 1.5 seconds. There you can choose levels and the length of a round, turn automatic levels on or off, show or hide the Friends' house button, test the voice, see which numbers the child knows, and erase progress.

Progress is saved in the browser, separately on each device.

## Files

| File | What's in it |
|---|---|
| `index.html`, `style.css` | Page structure and looks |
| `words.js` | All words and spoken phrases, in both languages |
| `friends.js` | The 61 animals and their snacks |
| `game.js` | Secret door, home screen, grown-ups panel, sound, saved progress |
| `feed.js` | Feed the friends, and dragging |
| `train.js` | Animal train |
| `voice-id.js`, `voice-en.js` | Recorded phrases (generated, don't edit by hand) |
| `sw.js` | Offline play. Lists every file the game needs, so add new files there |
| `manifest.webmanifest`, `icons/` | Name and icon for the browser tab and home screen |
| `fonts/` | The Fredoka font, under the [SIL Open Font License](fonts/OFL.txt) |
| `tools/` | Scripts that record the voices |

## Recording the voices again

Do this after changing a phrase in `words.js` or a name in `friends.js`. A phrase with no recording uses the device's own voice.

You need [Node.js](https://nodejs.org), [ffmpeg](https://ffmpeg.org) and [uv](https://docs.astral.sh/uv/). Set up once (about 130 MB of voices, plus a speech recognition model that downloads on the first run):

```sh
mkdir -p ~/.cache/edu-game-voices && cd ~/.cache/edu-game-voices
uv venv --python 3.12 venv
uv pip install --python venv/bin/python piper-tts faster-whisper praat-parselmouth
base=https://huggingface.co/rhasspy/piper-voices/resolve/main
for f in id/id_ID/news_tts/medium/id_ID-news_tts-medium en/en_US/hfc_female/medium/en_US-hfc_female-medium; do
  curl -fLO "$base/$f.onnx"
  curl -fLO "$base/$f.onnx.json"
done
```

Then, from the project folder:

```sh
~/.cache/edu-game-voices/venv/bin/python tools/make-voices.py id en
```

Only new phrases are recorded, which takes a few minutes. Add `--all` to record every phrase again, for example after changing the voice settings. Pitch, pace and how young the voice sounds are set at the top of `tools/make-voices.py`.

## Voice licence

The voices are made with [Piper](https://huggingface.co/rhasspy/piper-voices), using `id_ID-news_tts-medium` and `en_US-hfc_female-medium`. Both are based on datasets licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), so the recordings are for **non-commercial use only**. Replace them before any commercial use.
