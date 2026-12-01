---
name: unattended
description: The user calls this (/unattended) when the agent asked "should I continue?" or a similar question, or when work has a clear next step and the user is away. It means "yes, go ahead, and keep going without me". Work through the next steps of the agreed plan until a stop condition applies. Use on "/unattended", "go on unattended", "continue on your own", "keep going until you need me".
---

# Unattended

The call of this skill is a **yes** to the proposal or the question that is open now. It is also a yes to the next steps of the same agreed plan or design. It is not a yes to anything outside that plan.

## Work

1. Do the open step. Then do the next step of the agreed plan. Repeat.
2. Follow the normal rules: tests first, one step per Bash call, stage by path, commit finished work.
3. After each finished task, run the checks of that task. A failing check is not a stop reason: fix it, or find the cause.
4. Write down each decision that the plan left to you, with its reason, in the doc that owns it.

## Stop and ask

Stop at the first of these. Say which one applies and what you need, in two sentences.

- **A decision is the user's:** the choice changes what gets built, or two options trade off in a way you cannot judge from the repo and the earlier answers.
- **You are not sure:** a fact is unknown, a result is surprising, or a check passes for a reason you cannot explain. Never guess a number, a name or a limit that the user will live with.
- **A question for the user is open:** an earlier question that still has no answer.
- **The action is hard to undo or leaves the machine:** `git push`, a deploy, a cluster change, a delete of data or of a branch that `-d` refuses, a message to a person, a payment. The rules of the global `CLAUDE.md` for such actions still apply. Prepare the action, then give the user the exact command.
- **The work leaves the plan:** a new feature, a new dependency, or a change of the design. Ask first (see "Scope" in the global `CLAUDE.md`).
- **A security or cost doubt:** an open secret, a wider permission, a new public path, a new paid service.

## Finish

When you stop, or when the plan is done, give a short report:

- What you did, as a list of commits.
- What you did not do, and why.
- The one thing you need from the user, as a question with your recommendation.

Do not narrate the steps in between. Do not repeat what the commits show.
