# Interface text

## Wording

- **Let the control carry the instruction.** Delete lead-in text that a control
  can say itself. A placeholder shows the format, so "enter the full name
  including its ending" goes. A button that names the next step ("Continue to
  payment", not "Buy") shows that nothing is charged yet. Keep the visible
  label: the placeholder is a format hint only.
- **Name the action in plain, positive words.** Say what the user gets:
  "Create a new project", not "Create a project that does not exist yet".
- **Never word the product's role as ownership of the user's asset.** "The
  platform becomes the owner of record" reads as "the platform owns it". Say what
  the product does and what stays: "The platform manages the domain. Ownership
  does not change."
- **Word a prerequisite as the next step, not as a block.** "Next: contact
  details, then payment." supports the reader. "A purchase cannot start without
  contact details." restricts, and states the same fact.

## Values, states and buttons

- **No variables in running prose.** A sentence never carries a value ("This plan is paid with Visa ending 0042"). Show the value as a label and value pair (a `dl` row: "Payment method: Visa ending 0042"), and keep the sentence static. A value is never said twice on one page.
- **A time shows in the time zone of the browser first, and UTC in brackets** ("29 Nov 2026, 21:41 (29 Nov 2026, 20:41 UTC)"). Render it as a `<time datetime>` with the server text as fallback.
- **States and kinds are shown in words, never as internal names.** "pending_sync" means nothing to a customer: map every state, origin and type to a short phrase ("Waiting for sync", "Created here") in one place, and use it in lists and on detail pages.
- **A button names what happens.** "Delete" is wrong for an action that does not delete now. Say "Let this plan expire" for a cancel at the end of the term, "Remove from the platform" for removal at once, and offer neither while the thing is still being set up (say when it will be possible). The confirm text says the same thing in more words.
- **A value appears once on a page.** If the section that edits a value shows it (the current payment method), the summary list above does not repeat it.

## Sentences and claims

- **Plain language:** follow ISO 24495-1 (German edition: DIN ISO 24495-1). Not
  "Leichte Sprache" (DIN SPEC 33429), unless the product targets that audience.
- **Sentence rules:** ASD-STE100 for English, tekom "Regelbasiertes Schreiben"
  for German.
- **Address nobody on a website:** no "du", no "Sie", no "you". Name the thing
  ("das Dokument"), give an instruction without a subject ("Bitte erneut
  hochladen."). If a sentence turns unclear that way, keep the form of address
  the project already uses, on every page.
- **Do not talk about the reader in the third person either.** The reader is
  the customer and reads the text. "Die MX-Einträge bleiben beim Kunden" and
  "das Limit, das der Kontoinhaber setzt" address a stranger. Write what the
  product does or what is true ("die MX-Einträge bleiben unverändert", "ein
  selbst gesetztes Limit"). A legal text keeps its defined terms.
- A legal text keeps the wording that a lawyer approved.
- **Say what the system does and what the reader must do. Nothing else.** Check
  each claim against the code path behind it: what is checked, when, and what
  happens on failure. Name a mechanism by what it proves. A code from a mailbox
  proves access to that mailbox: it does not "confirm the address" or "verify
  that you are the owner". Never promise an outcome that the code does not
  enforce. Write the steps in the order in which they happen.
- **One job for each kind of text:**
  - Label: the noun. No verb, no help.
  - Description (between label and control): what the field is for, or its
    format. One sentence. Never repeat the label.
  - Hint (under a control): what applies in the current state. One sentence.
  - Warning: the consequence, placed before the action that it belongs to.
  - Error: SKILL.md section 6.
  - Button: the verb of the action ("Change payment method").
  - Empty state and success: the fact, then the next step.
