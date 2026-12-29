<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/habits-dark.gif">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/habits-light.gif" width="800" alt="Three AI models get the same note about a fishing trip and all add a 'next time' vow and hashtags nobody asked for. With the skill on, the same request ends on a dry joke made from the note itself">
</picture>
</p>

# power-humanizer

[![CI](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml/badge.svg)](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/Power-xc/power-humanizer?color=111)](https://github.com/Power-xc/power-humanizer/releases)
![format](https://img.shields.io/badge/format-Agent%20Skills-111)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[한국어](README.md)

AI has writing habits. power-humanizer is a Korean writing skill that finds them in the phrasing, the sentence shapes, the way a text unfolds and the headings nobody needed, then fixes them while keeping the writer's own voice. In Claude Code, hooks also check each reply and ask for one rewrite when a habit is still there.

**If it helps, please give it a ⭐ Star at the top right.** Stars make it easier for people with the same problem to find it.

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

Asking an AI to sound less like an AI did not work. I tried most of the popular AI-trace removal skills on GitHub and was not happy with any of them.

Next I collected the tone, words, expressions and sentences that competing brands actually use, and had the model write from that. It got better, and it still felt like AI.

So I generated many texts and read them side by side. Stock phrases such as "beyond simply ~" and "what matters in the end" were everywhere, but the texts stayed alike after those were gone. They opened the same way, broke paragraphs in the same places, put the emphasis in the same spot and closed the same way.

The picture at the top is one case. Claude Opus 5.6, Sonnet 5.6 and Haiku 5.5 got the same note, and all three added a vow nobody made and hashtags nobody asked for. Asked for the first paragraph of a rice cooker page, Opus and Sonnet produced the identical headline.

## Habits it fixes

| Where             | What it looks like                                                        | What the skill does                                   |
| ----------------- | ------------------------------------------------------------------------- | ----------------------------------------------------- |
| Phrasing          | "beyond simply ~", "what matters in the end", "perhaps we"                | Drops the wind-up and says the thing                  |
| Sentence shape    | "not A but B", "meaningful in that ~"                                     | States the fact when there is nothing to contrast     |
| Endings           | Clipped noun endings, the same ending all paragraph                       | Joins sentences by reason and order                   |
| Development       | Opens on empathy, reaches an insight, closes on "next time"               | Stops at what happened                                |
| Translationese    | Korean that reads like translated English                                 | Uses what people say in Korean                        |
| Over-structuring  | "What I removed / what I added", bold labels on every paragraph           | Turns it back into paragraphs unless readers scan it  |
| Invention         | Weather, feelings, promises and effects that were never given             | Stays within the material and asks one thing if short |

The full list, with the cases where each one should stay, is in [tells.md](skills/natural-voice/references/tells.md) (Korean). A single word is never enough to trigger an edit, because people use those words too.

Comparison tables, checklists and install steps keep their structure. The writer's word choices, politeness level, jokes and clipped notes style stay as well. Flattening everything into short casual sentences would just be another AI style.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-en-light.svg" alt="A start hook adds the baseline, the natural-voice skill reads the guide for the situation and writes, and a stop hook checks the reply against the habit rules and asks for one rewrite when something is caught">
</picture>

A hook adds a short baseline when the session starts. When you ask for a piece of writing, it adds the guide for that situation, such as social posts, ads or email. After the reply, 49 rules look for leftover habits. If something is caught, the model is told what and why, and rewrites once. The same check runs before a mail or messenger tool sends text, and AI signatures are removed there.

The hooks call no model and use no network. To follow up on edits, they keep your last request in a temporary folder on your computer and delete records older than a day when a new session starts.

`HUMANIZER_OFF=1` turns all hooks off. `HUMANIZER_KEEP_SIGNATURE=1` leaves AI signatures alone.

## Check a file

```sh
npx github:Power-xc/power-humanizer check post.md
```

It prints each line that was caught, how to fix it and when to leave it, without editing the file. Add `--json` for tools. A hit does not mean an AI wrote the text: 2 to 3 percent of human texts are caught too.

## Results

On December 29, 2026, three models answered 20 writing requests, once without the skill and once after reading it. Another AI compared the 60 pairs without knowing which side used the skill.

| Out of 60                    | Without | With |
| ---------------------------- | ------: | ---: |
| Picked as the better reply   |      14 |   44 |
| Invented something           |      31 |    0 |
| Added something unrequested  |      22 |    1 |
| Longer than needed           |      33 |    0 |
| Too thin                     |       0 |   22 |
| Caught by the habit rules    |      46 |    2 |

Two pairs were ties. Thin text is the weak spot, mostly in ad copy and words of comfort written from a short note. A note with more in it gives the skill more to write from. The habit rules were built from these same 60 replies without the skill, so the 46 is inflated. On texts the rules had not seen, they caught 2.8% of 181 human essays, 2.5% of 4,000 public petitions and 18.8% of 590 AI essays from 2025.

One AI judge ran once, and no human has scored the replies yet. The method and an earlier 38-case run are in [docs/evaluation.md](docs/evaluation.md) (Korean).

It does not promise to pass AI detectors, does not plant typos to look human, and never removes sponsorship or AI-authorship labels.

## Update

For the plugin, run `/plugin marketplace update power-humanizer` and then `/plugin update power-humanizer@power-humanizer`. If you used `npx`, run the same command again. Skills you edited are left alone unless you add `--force`.

## Contributing

If you see a habit it misses, or a good sentence it catches, leave the sentence in an [issue](https://github.com/Power-xc/power-humanizer/issues). [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a rule. The public repositories whose taxonomies informed this one are credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

If your writing came out better, please leave a ⭐ Star at the [top of the repository](https://github.com/Power-xc/power-humanizer).

[MIT](LICENSE)
