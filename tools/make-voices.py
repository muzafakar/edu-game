"""Records every phrase in the game with an offline neural voice (Piper) into voice-id.js / voice-en.js.
The grown-up voice is then reshaped into a child's, and short phrases get several takes: the clearest one is kept.
Run again after changing words.js or friends.js. Only new phrases are recorded; add --all to redo every one:
  ~/.cache/edu-game-voices/venv/bin/python tools/make-voices.py id en
"""
import base64, difflib, json, pathlib, re, subprocess, sys
import numpy as np
import parselmouth
from faster_whisper import WhisperModel
try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:
    from piper import PiperVoice, SynthesisConfig

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path.home() / '.cache/edu-game-voices'
MODEL = {'id': 'id_ID-news_tts-medium', 'en': 'en_US-hfc_female-medium'}
SLOW = 1.18     # speaking pace: higher is slower
MOUTH = 1.2     # child-sized mouth and throat: 1 = grown-up, about 1.3 = very small
PITCH = 305     # Hz; a 5 to 7-year-old is around 300
LIVELY = 1.15   # how much the melody moves: 1 = as the grown-up voice
TAKES = 7       # most tries for a phrase of one to three words
phrases = json.loads(subprocess.check_output(['node', ROOT / 'tools/phrases.js']))

listener = WhisperModel('small', compute_type='int8', cpu_threads=4)
NUM = {'id': 'satu dua tiga empat lima enam tujuh delapan sembilan'.split(), 'en': 'one two three four five six seven eight nine'.split()}


def plain(text, lang):
    text = re.sub('[1-9]', lambda m: NUM[lang][int(m[0]) - 1], text.lower())
    return re.sub('[^a-z ]', '', text).strip()


def record(voice, spoken, slow):
    parts = []
    for chunk in voice.synthesize(spoken, syn_config=SynthesisConfig(length_scale=slow)):
        parts += [chunk.audio_float_array, np.zeros(int(voice.config.sample_rate * .18), np.float32)]  # pause between sentences
    a = np.pad(np.concatenate(parts), voice.config.sample_rate // 5).astype(float)
    child = parselmouth.praat.call(parselmouth.Sound(a, voice.config.sample_rate), 'Change gender', 100, 500, MOUTH, PITCH, LIVELY, 1)
    return child.values[0]


def clarity(a, rate, text, lang):
    b = np.interp(np.arange(0, len(a), rate / 16000), np.arange(len(a)), a).astype(np.float32)
    heard = ''.join(x.text for x in listener.transcribe(b, language=lang, beam_size=1)[0])
    return difflib.SequenceMatcher(None, plain(text, lang), plain(heard, lang)).ratio()


for lang in [a for a in sys.argv[1:] if a in MODEL] or MODEL:
    out = ROOT / f'voice-{lang}.js'
    kept = {} if '--all' in sys.argv or not out.exists() else {json.loads(k): v for k, v in re.findall(r'^(".*"): "([^"]*)",?$', out.read_text(), re.M)}
    voice = PiperVoice.load(CACHE / f'{MODEL[lang]}.onnx')
    rate, clips = voice.config.sample_rate, {}
    for text in phrases[lang]:
        if text in kept:
            clips[text] = kept[text]
            continue
        spoken = text if text[-1] in '.!?' else text + '.'
        best = -1
        for take in range(TAKES if len(text.split()) <= 3 else 1):
            b = record(voice, spoken, SLOW + .05 * (take % 4))
            score = clarity(b, rate, text, lang) if len(text.split()) <= 3 else 1
            if score > best: a, best = b, score
            if best > .97: break
        if best < .9: print(f'  {lang}: least clear {best:.2f} {text!r}', flush=True)
        loud = np.flatnonzero(np.abs(a) > .015)
        a = a[max(0, loud[0] - int(rate * .03)): loud[-1] + int(rate * .12)]
        a = a * min(.13 / np.sqrt(np.mean(a[np.abs(a) > .015] ** 2)), .95 / np.abs(a).max())  # even loudness
        mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-b:a', '40k', '-f', 'mp3', '-'],
                             input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        clips[text] = base64.b64encode(mp3).decode()
    lines = ',\n'.join(f'{json.dumps(k, ensure_ascii=False)}: "{v}"' for k, v in clips.items())
    out.write_text(f'/* Made by tools/make-voices.py: each phrase as a base64 MP3. Do not edit by hand. */\nVOICES.{lang} = {{\n{lines}\n}};\n')
    print(lang, len(clips), 'phrases', round(out.stat().st_size / 1e6, 2), 'MB', flush=True)
