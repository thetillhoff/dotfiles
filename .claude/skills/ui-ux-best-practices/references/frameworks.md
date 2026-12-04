# Theory to cite, and component libraries

## Cite by name

These are public. Name the one that carries a finding:

- [Nielsen's 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [Tog's principles of interaction design](https://asktog.com/atc/principles-of-interaction-design/)
- Gestalt principles (proximity, similarity, common region and the rest)
- Fitts's law
- Saffer's microinteractions: trigger, rules, feedback, loops and modes
- Design systems to study: the list in
  [awesome-design-systems](https://github.com/alexpate/awesome-design-systems).
  For forms and service flows, GOV.UK, USWDS and NHS.

## Component library delivery models

Component libraries differ less in *what* components they offer than in *how*
they deliver behavior and styling. The model decides whether a library fits a
server-rendered / htmx / vanilla stack at all. Pick by delivery model first.

| Model | What you get | Server-rendered / htmx fit | Examples |
| --- | --- | --- | --- |
| **CSS-class framework** | You write the HTML, they style it; interactivity via a small optional vanilla JS layer keyed off `data-*` | **Best.** Server emits classed markup; swaps are trivial, zero client state | daisyUI, Flowbite, CoreUI (Bootstrap) |
| **Web components** | Behavior + style encapsulated in custom elements (`<wa-button>`); framework-agnostic by standard | **Excellent** (portable). Caveat: re-init / attribute-vs-property on htmx-swapped nodes | Web Awesome (ex-Shoelace) |
| **Headless / behavior** | Logic + a11y, no styles; the behavior contracts in `component-behavior.md` | Poor unless React - behavior is framework-bound | React Aria, Radix, Ark, Headless UI, Base UI |
| **Copy-paste source** | You own the code, no dependency - but the code is React | React only | shadcn/ui |
| **CSS-in-JS runtime** | Styles authored in JS, tied to the component framework's render | Worst - React-authored even when "zero-runtime" | Kuma UI, most styled-components-likes |

For a server-rendered / htmx / vanilla stack, in order: **Web Awesome**
(framework-agnostic web components), then **daisyUI** (the most explicitly
htmx-oriented Tailwind class layer) or **Flowbite**, then **CoreUI** for the
Bootstrap idiom. `shadcn/ui` only if the stack is React; its citable idea for
everyone is *delivery-by-copy* - own the source instead of a version-locked
dependency.

Two portable lessons regardless of stack: **encapsulate behavior in the element,
not in page-level JS** (why web components survive server rendering), and make
vanilla component JS **key off `data-*` hooks** so it coexists with
htmx-swapped DOM. When you do need rich-widget behavior, take it from the
`component-behavior.md` contracts - don't hand-roll a combobox or a focus trap.
