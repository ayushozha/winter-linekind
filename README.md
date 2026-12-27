# Linekind

Rehearse a talk from short cues, reveal each line when ready and give the hardest parts another turn.

[Open Linekind](https://winterlabs.srv1165436.hstgr.cloud/linekind/) · [Watch the 68-second film](https://winterlabs.srv1165436.hstgr.cloud/linekind/watch.html) · [Read the project notes](projects/linekind/README.md)

[![Linekind film poster](projects/linekind/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/linekind/watch.html)

Built for [VERSEHACK 1.0](https://unstop.com/hackathons/versehack-10-open-innovation-hackathon-buildverse-community-1845342). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/linekind/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/linekind/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py linekind
```

To test the hosted app and film playback, run `python test/flows.py linekind --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/linekind/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/e4ce2bdbb61de1b450b9da66c7745ae46ec7f23d/projects/linekind/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/e4ce2bdbb61de1b450b9da66c7745ae46ec7f23d/motion/linekind) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/linekind.mp4) or read the [captions](projects/linekind/captions.vtt). The film’s SHA-256 digest is `63fa1b21c65b6edd5bd6f19b050cfb044413fa3c2f22503c3f80f2d31aff10b7`.
