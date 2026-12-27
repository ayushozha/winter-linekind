# Linekind

[Practice the example](https://winterlabs.srv1165436.hstgr.cloud/linekind/) · [Watch the 68-second walkthrough](https://winterlabs.srv1165436.hstgr.cloud/linekind/watch.html) · [VERSEHACK 1.0](https://unstop.com/hackathons/versehack-10-open-innovation-hackathon-buildverse-community-1845342)

A student rehearsing a short talk can know most of the script and still stumble on one sentence. Linekind lets the speaker practice that line from its opening words or initials, check the original, then run just the lines they want to repeat.

## Try the built-in talk

1. Open **A pocket museum**, an original fictional talk in six lines. Lines 2 and 5 have stars. The selected third line mentions a bus ticket.
2. Star line 3 and select **Starred only**. The next take has lines 2, 3 and 5 in script order.
3. Compare **Full line**, **First words** and **Initials**. Choose Initials and select **Start rehearsal**.
4. Read the first prompt aloud, reveal the original and choose **Got it**. On the bus ticket line choose **Try again**. Choose **Got it** for the last line.
5. The next take can focus on line 3. Complete it and download **Save times CSV**. Go back to the script to print cards for the selected lines.
6. Use **Edit script** to replace the example. Put a new prompt on each line. Saving clears previous rehearsal results.

## Run locally

With Python 3.10 or newer, run the following command from the repository root.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/linekind
```

Open [the practice page](http://127.0.0.1:8080/) in a browser with JavaScript, Unicode property escapes, native dialogs and structuredClone. The client uses local assets and has no server-side code, account or API setup.

## Behavior

- A script holds up to 24 explicit lines of up to 180 UTF-16 code units each. Blank lines are dropped and internal whitespace is normalized. Cueing works best in languages with spaces between words. Contractions and hyphenated words count as one token.
- A full-line take shows the text while reading. Opening-word cues show the first two words, shortened further for short lines. Initial cues show one leading character per token. The outline is hidden during practice.
- The timer runs only while the prompt is active. Revealing the line freezes its time. Manually pausing or switching to a different tab also pauses timing. Resume explicitly after returning.
- A completed take retains your own Ready or Try again ratings in memory. The next retry uses only the lines marked Try again. If all are ready, the current set can be repeated. Leaving a take early discards that take. Earlier completed takes stay available until a script change, reload or tab close.
- The CSV contains take, line number, cue type, prompt duration in seconds and the self-rating. It excludes your title and script. Printable cards include the script, with an opening-word cue when Full line is selected. Handle any private text in those printouts accordingly.

## Limitations

Linekind never requests the microphone. It cannot judge delivery, pronunciation, accuracy or progress. The timing measures the interval between showing and checking a cue. The film and pitch use a scripted demonstration, including automated test interactions. They offer no evidence of learning gains or real student usage. The app does not persist or sync text or ratings. Keep your own copy of the original script.

## Verification

Run the model suite with Node.js 22 or newer.

```sh
node --test projects/linekind/model.test.mjs
```

After installing Python Playwright and Chromium, test the built app.

```sh
npm run build
python test/flows.py linekind
```

The tests cover cue generation, timers, retries, script replacement, canceled takes, keyboard-accessible controls, CSV content and both A4 and Letter print layouts. Printer hardware has not been tested.

## Credits and AI disclosure

OpenAI Codex developed the concept, example script, interface, code, tests, documentation, submission materials and film composition for Ayush Ojha. OpenAI ImageGen created the interface study and pitch cover art. OpenAI Sound provided the fictional narration. Motion Studio rendered the video with procedural effects and real app captures. The app itself uses deterministic local JavaScript. It does not send text to an AI service.

[Inter](https://fontsource.org/fonts/inter) and [Source Serif 4](https://fontsource.org/fonts/source-serif-4) are bundled under the SIL Open Font License. See the [Inter license](assets/OFL-inter.txt) and [Source Serif 4 license](assets/OFL-source-serif-4.txt).
