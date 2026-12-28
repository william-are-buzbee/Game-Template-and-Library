# changes — one file a version

Since 28 Dec 2026 every version writes its own file here, and `CHANGELOG.md` (every version before) takes no more. Two pull requests open at once
used to write the same lines at the end of `CHANGELOG.md` and the top of `HANDOFF.md` under the same number, so whichever merged second was blocked.

- **The file:** `changes/v11.<n>.md`, `<n>` **the number of its pull request**, so no two are the same and nothing has to be handed out at the
  merge. Before opening it, `<n>` is one more than the newest issue or pull request (`gh api "repos/<owner>/<repo>/issues?state=all&per_page=1" --jq '.[0].number'`);
  look again once it is open, and rename if another came first. A fix after the person looked, in a pull request of its own, is a version like any other.
- **Its first line** is `## v11.<n> — title (date)`; the build stops if the number is not the file's name.
- **Then "Now:"**, one short paragraph: what changed, where (the knobs by name), what to ask the person. It is what `HANDOFF.md`'s top was.
- **Then the entry**, as in `CHANGELOG.md`: what changed and why, what was seen, what it cost, what was checked, and "Unseen, ask in this order".

Where things stand is the "Now:" of the newest five, and `HANDOFF.md`'s "Open". From this folder: `ls -v v*.md | tail -5`. The history of one thing: grep this folder and `CHANGELOG.md`.
The build stamps the highest number of the two into the pages; it is the version a report says. A gap in the numbers is a pull request that was not a version.
