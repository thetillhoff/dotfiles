# Product and UX strategy

What to decide before and around the screens. A book name says where an idea
comes from. The book was not read for this file: check it before you quote it.

## Order of decisions (Garrett, five planes)

Strategy (user need, business goal) → scope (features, content) → structure
(flows, information architecture) → skeleton (layout, navigation) → surface
(visuals). A complaint about one plane often starts one plane below it.

## Find out with little (Buley; Gothelf and Seiden)

- State the assumption as a test: `We believe <outcome> happens if <user> can <action> with <feature>. We know this when <signal>.`
- Measure the outcome (behaviour that changed), not the output (features shipped).
- Build the smallest thing that can prove the assumption wrong.
- No budget: proto-personas, a comparison with competitors, many sketches before
  one build, a hallway test with about 5 people, then fix and test again.

## Design for a goal (Cooper)

- One primary persona per interface. A screen for everyone fits nobody.
- Most users stay intermediates. Optimize for them, not for the first visit.
- Remove excise: each step that serves the software and not the goal.
- Offer undo instead of a confirm dialog where the action can be reversed.

## Simplify, in this order (Colborne)

Maeda's laws and a procedure to cut a page: `simplicity.md`.

1. **Remove** the feature or the element.
2. **Organize** what stays into few, clear groups.
3. **Hide** the rare part behind progressive disclosure.
4. **Displace** it to the device or step that does it better.

Before all four: does this need a screen at all (Krishna)? A default, an
automation or a message in an existing channel can replace it.

## The user does not study the page (Krug)

- Users scan, take the first plausible option, and guess how it works.
- **Trunk test:** on any page, without context, a reader finds the site, the page,
  the sections, the options here, the position and the search.
- Cut the words by half, then look again.

## Mind limits (Johnson)

- Working memory holds about 4 items. Never make a user carry a value between
  screens.
- Users see what they expect and miss changes outside their focus.
- Response limits: 0.1 s feels instant, 1 s keeps the flow, 10 s loses attention.

## Behaviour patterns to serve (Tidwell)

Safe exploration, instant gratification, satisficing, change of mind midway,
deferred choices, habituation, spatial memory, return after an interruption.

## Persuasion and its limit (Anderson; Nodder; Thomas)

- Needs build up: functional, reliable, usable, then pleasant. Do not add play to
  a flow that fails.
- Defaults, framing, anchoring and social proof steer people. Use them only in a
  way that the user would accept if you explained it.
- Never use a deceptive pattern ([deceptive.design](https://www.deceptive.design/types)).
- Ask for each persuasive element: who gains, and who pays if the user is wrong?

## Defend a design decision (Greever)

Answer three questions: which problem does it solve, how does it help the user,
why is it better than the alternative?
