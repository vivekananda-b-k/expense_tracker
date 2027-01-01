---
name: commit-and-push
description: Review repository changes, create a commit with a supplied message, and push it safely. Use when asked to commit or push changes.
---

# Commit and push

1. Inspect the current branch, `git status`, and the full diff. Summarize the files and changes that would be included.
2. Do not include unrelated changes, secrets, credentials, or generated files. Stage only reviewed, in-scope files; do not use `git add .` by default.
3. Run the relevant checks, then review the staged diff.
4. Use the commit message supplied by the user. If none was supplied, ask for one. Unless the user explicitly opts out, append:

   `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`

5. Show the staged files, checks, target branch, and exact commit message. Ask for explicit approval before every commit. Do not commit until approved.
6. Create a normal commit. Never amend an existing commit or bypass hooks. If the commit fails, stop and report the error.
7. Ask for explicit approval before pushing unless the user has clearly authorized that specific push. Push only to the intended branch; never force-push.
8. Verify the commit and push status, then report the commit hash, branch, and validation results.
