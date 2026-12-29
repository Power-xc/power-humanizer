<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/hero-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/hero-light.svg" width="100%" alt="A long reply to 'what time tomorrow?' with a title, numbered items and a one-line summary. Each AI habit gets a red wavy underline, then everything fades and only '3시' (3 o'clock) is left, very large. A made-up sample">
</picture>

# power-humanizer

[![CI](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml/badge.svg)](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/Power-xc/power-humanizer?color=111)](https://github.com/Power-xc/power-humanizer/releases)
![format](https://img.shields.io/badge/format-Agent%20Skills-111)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[한국어](README.md)

You ask what time to meet, and the answer comes back with a title, a numbered list and a one-line summary. power-humanizer is a Korean writing skill that finds AI habits like these and fixes them while keeping the writer's own voice.

### [Underline the AI habits in your text →](https://power-xc.github.io/power-humanizer/)

It runs in the browser with nothing to install, and your text never leaves the page. It reads Korean.

**If it was fun or useful, please give it a ⭐ Star at the top right.** Stars make it easier for people with the same problem to find it.

The skill is written in Korean and its rules target Korean text. It covers translation to and from English, Japanese and Chinese, but it is not a general English humanizer. [docs/skill.en.md](docs/skill.en.md) is an English translation of the skill for reading.

## Install

In Claude Code, install the plugin. It brings the skill and the hooks.

```text
/plugin marketplace add Power-xc/power-humanizer
/plugin install power-humanizer@power-humanizer
```

For Codex, Cursor, Gemini CLI or Copilot, run this in your project folder. It installs the skill without the hooks.

```sh
npx github:Power-xc/power-humanizer --tool agents
```

For claude.ai, download `natural-voice.zip` from the [latest release](https://github.com/Power-xc/power-humanizer/releases/latest) and upload it on the Skills screen in settings.

Then ask as you normally would: "write an Instagram caption from this note", "fix only the parts that sound like AI", "here are three old posts, write this one in my voice".

## Deleting words was not enough

Asking an AI to sound less like an AI did not work. I tried most of the popular AI-trace removal skills on GitHub and was not happy with any of them. Writing from the tone and sentences competing brands actually use got better results, and it still felt like AI.

So I read many AI texts side by side. They stayed alike even after every stock phrase was gone, because they opened the same way, put the emphasis in the same spot and closed the same way.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/endings-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/endings-en-light.svg" width="100%" alt="How three models ended a post from the same fishing note: all three start with 다음엔 (next time). With the skill it ends on a dry joke from the note">
</picture>

These lines are from real answers by Claude Opus 5.6, Sonnet 5.6 and Haiku 5.5. All three added a "next time" vow nobody made, and hashtags nobody asked for after it.

Counted against human writing, the difference shows most in the shape of the text.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/counts-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/counts-en-light.svg" width="100%" alt="2,181 human texts against 5,642 Claude replies: three or more parentheses 5% and 43%, arrows 0.6% and 24%, lines ending in a colon 0% and 10%, three things 0.6% and 7%, summed up 0% and 6%">
</picture>

## Habits it fixes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/anatomy-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/anatomy-en-light.svg" width="100%" alt="Seven habits marked in a made-up post: a title nobody asked for, a wind-up phrase, not A but B, everything in threes, translated comfort, ending on a vow, unrequested hashtags">
</picture>

It also fixes clipped noun endings, template headings such as "What I removed / what I added", and invented feelings or promises. The full list, with the cases where each one should stay, is in [tells.md](skills/natural-voice/references/tells.md) (Korean). People use these words too, so a single word is never enough to trigger an edit.

Comparison tables, checklists and install steps keep their structure. The writer's word choices, politeness level, jokes and clipped notes style stay as well. Flattening everything into short casual sentences would just be another AI style.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-en-light.svg" alt="A start hook adds the baseline, the natural-voice skill reads the guide for the situation and writes, and a stop hook checks the reply against the habit rules and asks for one rewrite when something is caught">
</picture>

A hook adds a short baseline when the session starts. When you ask for a piece of writing, it adds the guide for that situation, such as social posts, ads or email. After the reply, 51 rules look for leftover habits. If something is caught, the model is told what and why, and rewrites once. The same check runs before a mail or messenger tool sends text, and AI signatures are removed there.

The hooks call no model and use no network. To follow up on edits, they keep your last request in a temporary folder on your computer and delete records older than a day when a new session starts.

`HUMANIZER_OFF=1` turns all hooks off. `HUMANIZER_KEEP_SIGNATURE=1` leaves AI signatures alone.

## Check a file

```sh
npx github:Power-xc/power-humanizer check post.md
```

It prints each line that was caught, how to fix it and when to leave it, without editing the file. Add `--json` for tools. A hit does not mean an AI wrote the text: 2 to 3 percent of human texts are caught too.

## Results

On December 29, 2026, three models answered 20 writing requests, once without the skill and once after reading it. Another AI compared the 60 pairs without knowing which side used the skill.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/results-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/results-en-light.svg" width="100%" alt="60 pairs: picked as better 14 against 44, made something up 31 against 0, needlessly long 33 against 0, added unasked extras 22 against 1, too thin 0 against 22">
</picture>

Two pairs were ties. Thin text is the weak spot, mostly in ad copy and words of comfort written from a short note. A note with more in it gives the skill more to write from. The habit rules caught 46 of the replies without the skill and 2 with it. They were built from those same replies, so the 46 is inflated. On texts the rules had not seen, they caught 2.8% of 181 human essays, 2.5% of 4,000 public petitions and 19.3% of 590 AI essays from 2025.

The comparison used 1.0.0. One AI judge ran once, and no human has scored the replies yet. The method and an earlier 38-case run are in [docs/evaluation.md](docs/evaluation.md) (Korean).

It does not promise to pass AI detectors, does not plant typos to look human, and never removes sponsorship or AI-authorship labels.

## Update

For the plugin, run `/plugin marketplace update power-humanizer` and then `/plugin update power-humanizer@power-humanizer`. If you used `npx`, run the same command again. Skills you edited are left alone unless you add `--force`.

## Contributing

If you see a habit it misses, or a good sentence it catches, leave the sentence in an [issue](https://github.com/Power-xc/power-humanizer/issues). [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a rule. The public repositories whose taxonomies informed this one are credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

If your writing came out better, please leave a ⭐ Star at the [top of the repository](https://github.com/Power-xc/power-humanizer).

[MIT](LICENSE)
