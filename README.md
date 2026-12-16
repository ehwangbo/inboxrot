# Inboxrot

Doomscrolling has gone too far. Let's take it further.

Inboxrot turns your Gmail inbox into a feed of short vertical reels. Pull the lever, scroll, double tap to save, and get a to-do list at the end.

![Inboxrot on desktop](docs/desktop.jpg)

## Run it

Open `index.html` in a browser and pull the lever. It plays a sample inbox. There is no build step. Three.js and the fonts load from a CDN, so you need to be online.

Every email in the sample inbox is made up.

## What works where

| | Any browser | Inside Claude, as an artifact |
|---|---|---|
| Sample inbox, all four modes | Yes | Yes |
| Your own Gmail | No | Yes, read-only |
| New scripts written by Claude | No | Yes |
| Voice narration | No | Where the browser supports it |

The last three use Claude's artifact features (`window.claude`). To run them elsewhere you would need your own Google sign-in, AI and text-to-speech.

## Modes

The same email, told four ways: Brainrot, Gossip, Cinema and News.

![One email in four modes](docs/four-modes.jpg)

## Controls

| Action | Keys or touch |
|---|---|
| Next or previous reel | Swipe, or the arrow keys |
| Pause | Tap, or Space |
| Save | Double tap, or S |
| Filming mode | The button on the start screen. R restarts, Esc exits |

## Privacy

- Gmail is only ever searched. Nothing is sent, deleted, archived or changed.
- It reads the sender, subject and preview line, not the full email.
- Mail that looks private (login codes, ID numbers, health, pay) is held back before it reaches the AI. The filter is a pattern match and can miss things.

## Files

- `index.html`: page and styles
- `app.js`: Gmail, scripts, playback, recap
- `worlds.js`: the 3D scenes and the slot machine
- `samples.js`: the made-up inbox

By Evy Hwangbo, built with Claude.
