<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/hero-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/hero-en-light.svg" width="100%" alt="A long reply to 'what time tomorrow?' with a title, numbered items and a one-line summary. Each AI habit gets a red wavy underline, then everything fades and only '3시' (3 o'clock) is left, very large. A made-up sample">
</picture>

# power-humanizer

[![CI](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml/badge.svg)](https://github.com/Power-xc/power-humanizer/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/Power-xc/power-humanizer?color=111)](https://github.com/Power-xc/power-humanizer/releases)
![format](https://img.shields.io/badge/format-Agent%20Skills-111)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[한국어](README.md)

You asked what time to meet and got a notice. Nothing in it is wrong, and you can still tell an AI wrote it.

power-humanizer is a skill that removes the AI voice from Korean text. It works wherever you use AI: chat answers, email, reports, notices, translation, social posts. You don't have to mention tone, just ask the way you always do.

### [Underline the AI habits in your text →](https://power-xc.github.io/power-humanizer/)

Paste some Korean text and it marks the parts that sound like AI. There is nothing to install, and your text never leaves the browser.

One line installs it in Claude Code, Codex, Cursor, Gemini CLI or Copilot.

```sh
npx skills add Power-xc/power-humanizer
```

Without a terminal, [download the ZIP](https://github.com/Power-xc/power-humanizer/releases/latest/download/natural-voice.zip) and upload it on the Skills screen of claude.ai.

**If it was fun or useful, please give it a ⭐ Star at the top right.** Stars make it easier for people with the same problem to find it.

The skill is written in Korean and its rules target Korean text. It covers translation to and from English, Japanese and Chinese, but it is not a general English humanizer. [docs/skill.en.md](docs/skill.en.md) is an English translation of the skill for reading.

## What happens when you talk to an AI

### You vent, and a consultation starts

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/excel-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/excel-en-light.svg" width="100%" alt="Told about a whole day in Excel, the AI suggests a warm towel and offers to shorten the work with formulas. With the skill it says that would wear anyone's eyes out and asks what the work was">
</picture>

"Did nothing but Excel all day, my eyes are falling out." The AI prescribes a warm towel and offers pivot tables. With the skill: "A whole day of Excel would do that. What were you stuck on for so long?"

### A meeting moves by an hour, and an announcement arrives

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/meeting-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/meeting-en-light.svg" width="100%" alt="Asked to tell the team a meeting moved, the AI adds a megaphone, a title and a please-confirm line. With the skill it is two sentences: the new time, and that the room is the same">
</picture>

With the skill: "Tomorrow's meeting moved from 10 to 11. Same room, 3rd floor."

### You say thanks, and it makes a promise for you

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/farewell-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/farewell-en-light.svg" width="100%" alt="Asked for a farewell note to a team lead, the AI invents newfound courage and a vow to become that kind of senior. With the skill it only thanks them for staying late that day">
</picture>

The request only said the team lead stayed late with me after my mistake. The AI added that it gave me courage and that I will be the same kind of senior one day. The person reading it will think I wrote that.

All three are real answers by Claude Sonnet 5.6. The red lines mark what nobody asked for.

## Ask the way you always do

| You want | You say |
| --- | --- |
| An answer | Why do stocks fall when the exchange rate goes up? |
| A second opinion | The offer pays 20% more but the commute is three hours a day. Should I take it? |
| An email | Tell a client the delivery is two days late. The new date is the 12th |
| A report | 320 inquiries this month, 410 last month. Write it up for my manager |
| A translation | Put this English notice into Korean |
| A social post | Went fishing with my dad, caught nothing, ate three cup noodles. Write a post |
| An edit | Fix only the parts that sound like AI |
| Your own voice | Here are three old posts. Write this one in my voice |
| Typos only | Just check the typos |
| An opinion only | Tell me which parts sound like AI. Don't change anything |

In Claude Code the plugin does a little more. It checks each reply for leftover AI habits and asks for one rewrite when it finds some.

```text
/plugin marketplace add Power-xc/power-humanizer
/plugin install power-humanizer@power-humanizer
```

## Deleting words was not enough

I tried most of the popular AI-trace removal skills on GitHub and was not happy with any of them. The texts stayed alike even after every stock phrase was gone. Giving three models the same fishing note and lining up only the endings showed why.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/endings-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/endings-en-light.svg" width="100%" alt="How three models ended a post from the same fishing note: all three start with 다음엔 (next time). With the skill it ends on a dry joke from the note">
</picture>

The words differ and the way they end does not. So the skill also looks at how a text opens, where it puts the emphasis and how it closes.

## Habits it fixes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/anatomy-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/anatomy-en-light.svg" width="100%" alt="Seven habits marked in a made-up post: a title nobody asked for, a wind-up phrase, not A but B, everything in threes, translated comfort, ending on a vow, unrequested hashtags">
</picture>

It also fixes clipped noun endings, template headings such as "What I removed / what I added", and invented feelings or promises. The full list, with the cases where each one should stay, is in [tells.md](skills/natural-voice/references/tells.md) (Korean). People use these words too, so a single word is never enough to trigger an edit.

Comparison tables, checklists and install steps keep their structure. The writer's word choices, politeness level, jokes and clipped notes style stay as well. Flattening everything into short casual sentences would just be another AI style.

## Results

On December 29, 2026, three models answered 20 writing requests, once without the skill and once after reading it. Another AI compared the 60 pairs without knowing which side used the skill.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/results-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/results-en-light.svg" width="100%" alt="60 pairs: picked as better 14 against 44, made something up 31 against 0, needlessly long 33 against 0, added unasked extras 22 against 1, too thin 0 against 22">
</picture>

The skill's answer was picked 44 times out of 60. When a note is very short the result can come out plain, because the skill does not make things up. Adding one or two things that happened helps. No human has scored the replies yet.

It does not promise to pass AI detectors, does not plant typos to look human, and never removes sponsorship or AI-authorship labels.

## More

<details>
<summary><b>Counted against human writing</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/counts-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/assets/demos/counts-en-light.svg" width="100%" alt="2,181 human texts against 5,642 Claude replies: three or more parentheses 5% and 43%, arrows 0.6% and 24%, lines ending in a colon 0% and 10%, three things 0.6% and 7%, summed up 0% and 6%">
</picture>

The human texts are petitions and essays, and most of the Claude replies are work reports, so read the size of the gap and not the exact ratio.

</details>

<details>
<summary><b>How the comparison was run, and its limits</b></summary>

Two pairs were ties. Thin text is the weak spot, mostly in ad copy and words of comfort written from a short note. A note with more in it gives the skill more to write from. The habit rules caught 46 of the replies without the skill and 2 with it. They were built from those same replies, so the 46 is inflated. On texts the rules had not seen, they caught 2.8% of 181 human essays, 2.5% of 4,000 public petitions and 19.3% of 590 AI essays from 2025.

The comparison used 1.0.0. One AI judge ran once, and no human has scored the replies yet. The method and an earlier 38-case run are in [docs/evaluation.md](docs/evaluation.md) (Korean).

</details>

<details>
<summary><b>What the hooks do, and how to turn them off</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-en-dark.svg">
  <img src="https://raw.githubusercontent.com/Power-xc/power-humanizer/main/docs/architecture/flow-en-light.svg" alt="A start hook adds the baseline, the natural-voice skill reads the guide for the situation and writes, and a stop hook checks the reply against the habit rules and asks for one rewrite when something is caught">
</picture>

A hook adds a short baseline when the session starts. When you ask for a piece of writing, it adds the guide for that situation, such as social posts, ads or email. After the reply, 54 rules look for leftover habits. If something is caught, the model is told what and why, and rewrites once. The same check runs before a mail or messenger tool sends text, and AI signatures are removed there.

The hooks call no model and use no network. To follow up on edits, they keep your last request in a temporary folder on your computer and delete records older than a day when a new session starts.

`HUMANIZER_OFF=1` turns all hooks off. `HUMANIZER_KEEP_SIGNATURE=1` leaves AI signatures alone.

</details>

<details>
<summary><b>Check many files at once</b></summary>

```sh
npx github:Power-xc/power-humanizer check post.md
```

It prints each line that was caught, how to fix it and when to leave it, without editing the file. Add `--json` for tools. A hit does not mean an AI wrote the text: 2 to 3 percent of human texts are caught too.

</details>

<details>
<summary><b>Update</b></summary>

For the plugin, run `/plugin marketplace update power-humanizer` and then `/plugin update power-humanizer@power-humanizer`. If you installed with `npx skills add`, run `npx skills update`. If you used `npx github:Power-xc/power-humanizer`, run the same command again; skills you edited are left alone unless you add `--force`.

</details>

## Contributing

If you see a habit it misses, or a good sentence it catches, leave the sentence in an [issue](https://github.com/Power-xc/power-humanizer/issues). [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a rule. The public repositories whose taxonomies informed this one are credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

If your writing came out better, please leave a ⭐ Star at the [top of the repository](https://github.com/Power-xc/power-humanizer).

[MIT](LICENSE)
