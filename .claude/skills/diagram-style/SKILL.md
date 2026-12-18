---
name: diagram-style
description: House style for diagrams, with a focus on architecture diagrams (draw.io), and how to publish them on Confluence. Use whenever you draw, redraw or review a diagram of systems, networks or components, or put a diagram on a Confluence page. Applies on top of the drawio:drawio skill, which makes the file.
---

# Diagram style

Apply these rules to every diagram. Check them against the exported PNG, not against the XML. The generator (`scripts/gen.js`) enforces the rules it can measure. Fix every warning before export.

## Content

- Every diagram has a title with its type and scope, for example "Container diagram of the cluster".
- Every box has a name, a one-line role and, where it applies, its technology.
- Every arrow has a label with its intent and, where one exists, its protocol: "Reads events via gRPC", never "uses". One arrow is one direction.
- Never put an item in the legend that the diagram does not show. The generator drops legend entries without a match.
- The legend covers only what a reader cannot read from a name: the category of a box, named by what fits the diagram (Service, VM, System), line types, and the date of the last update. It does not list colours, icons or sources. Explain acronyms in the legend.
- Split by level of detail (context, containers, components) when one diagram gets too dense. The generator prints the element count of each diagram. No limit is set yet.

## View types

Pick the type from the question that the diagram answers. One diagram has one type, and the title names it.

- Who uses the system and what it touches outside: context diagram. Boxes are people and systems.
- What the parts of one system are: container diagram. Boxes are deployable parts and data stores.
- What is inside one container: component diagram. Show one container only.
- In which order a flow runs (login, request, deploy): dynamic view. Same boxes as a container diagram, but only the parts of this flow. Number every arrow in order ("1. Sends login request"). Use `link(id, sp, tp, { step: n })`. A flow with branches or loops (alt, parallel) or a strict time order between many parties: draw a draw.io UML sequence diagram with the drawio skill, outside the generator.
- Where the parts run (cloud, region, cluster, host): deployment view. Platforms and objects as containers, with the parts inside the place where they run.

## Facts and sources

- For a diagram of an existing codebase or of Terraform, run the `code-to-model` skill first and build the model from its facts file.
- Keep the facts in one model: elements (name, detail, type) and relations (from, to, label, line type). A view only places them, so no fact exists twice.
- Tag every element and relation with a source and a date: `live` (checked in the running system), `doc` (from a document), `assumed` (a guess, or two sources disagree). The date is the day of the check or of the reading, in yyyy-mm-dd.
- Check each fact against a live source where one exists. The project `AGENTS.md` says how. A fact that the live source contradicts becomes `assumed`. A relation is no surer than its weakest end.
- Show the word "assumed" in small grey italic text in an `assumed` box, and draw `assumed` arrows dotted. Source and date stay in the model and do not appear on the diagram. The legend shows the date of the last update.

## Layout

- Flow left to right (UI left, logic middle, data right) or top to bottom, so the main flow runs from top left to bottom right. An element with only outgoing arrows (a user, a camera) sits left or at the top. An element with only incoming arrows (a store, a mail service) sits right or at the bottom. The generator warns about a pure source that sits right of its targets.
- Draw an arrow for the party that does the call, not for a party that only configures it. A user resolves a name, so the arrow runs from the user to the DNS zone, not from the platform. Without proof of an automation (for example external-dns), draw no arrow from the platform to the zone.
- All boxes of one diagram have one size, set by the longest text. Long text wraps.
- Boxes sit on a grid. Positions that are close share a column or a row. Gaps are whole units and equal inside one container. Space inside a group is smaller than space between groups. A container has equal padding on the left, right and bottom. Siblings that need to line up with a neighbour container use `skip` (empty rows above).
- A box outside a container that talks to one box inside it lines up with that inner box: `show(key, rect, parent, { alignY: 'inner', alignX: 'column box' })`. Such a box takes no cell of the grid, so the row of the container keeps its height and the arrow is straight.
- A gap that holds an arrow label has room for the label plus 2 units.
- An arrow takes the route with the fewest corners. It attaches at the centre of a side, and it is straight when the boxes line up. Arrows on one side spread evenly. Incoming and outgoing arrows use different sides, unless that adds corners. Arrows from one source, or into one target, may share a run, like a bus.
- Straight beats centred. When several arrows leave or enter one side (also the side of a container), each one attaches at the height or column of its far end, so it runs straight. The generator does this when the spot lies on the side, keeps 1 unit from the next arrow and the straight line crosses no box. Otherwise the arrows spread evenly. To make more arrows straight, place the far boxes inside the span of the side (for example a queue under the services that use it).
- Bends are rounded (radius 12 px). The first and the last segment of an arrow are at least 20 px long, so the bend can curve.
- The smallest text is at least 12 px at the delivered width, the width at which the PNG shows on the page (`delivered`, default 1400 px). A diagram that is too wide fails: split it or make it narrower. Never shrink the figure on the page.
- Only arrows of one bus (same source or target, same label) may share a run or cross. Two arrows of one source with different labels must not cross: the one that turns first leaves on the inner side.
- Keep 1 unit (40 px) between an arrow and every parallel border (box or container) and every other parallel arrow, except arrows of one bus. So a gap that one arrow crosses is 2 units wide, a gap with two parallel arrows 3 units. An arrow that crosses a container border keeps 1 unit on each side before it bends or ends. Boxes and containers that are not nested keep 1 unit apart. The generator scores all of it while it routes and warns when a case remains.
- Fewer and shorter lines win. The generator searches the cells of every container (swap two boxes, move a box to a free cell) and the order of the arrows on a side, and keeps a change when the score drops: area, corners, total length, crossings, closeness, sources on the wrong side. A move away from the first guess of the script costs a little, so groups stay. The search always runs and no diagram is locked: a good rule set gives the same or a better layout each time, so an accepted layout that the search changes shows a missing rule. Add the rule. `DIAGRAM_REPORT=1` prints corners and length per arrow.
- Every arrow has a label. Arrows share one label only when they leave (or enter) at the same point. Arrows that leave a box on different sides each keep their label. The shared label sits on the run before the arrows split.
- A box beside a container lines up with the content of the container, not with its centre.
- Container titles stay inside the rounded corner: containers use a fixed corner radius of 12 px, whatever their size.
- No line lies on a container border. Arrows cross no other arrow and no box. No text overlaps other text: an arrow label never touches a container title, another label, a container border, a box or another arrow.
- Container titles are always left aligned, in every diagram of a set. An arrow steers clear of a title: it shifts sideways or takes another way.
- Arrows from one source, or into one target, with the same label leave at one point, share their first run like a bus, and split where the targets differ. They share one label. Model such a group with the label on one relation and an empty label on the others.
- Draw the legend as a labeled container below the content, one short horizontal sample per line type and per category, the label right of the sample.

## Containers

- A thing that holds resources is a container: a cloud, a project, a cluster. Draw it as a labeled box with its resources inside. Every arrow starts and ends on the border of a box or a container. An arrow from a container stands for all of its parts: use it only when every part does it, and say so in the label.
- Two categories of box. The category is the only visual differentiator, and the only one in the legend:
  - Platform (cloud, account, project, region): dotted border, light fill (alpha).
  - Object (VM, cluster, load balancer, service): solid border, stronger fill (alpha).
- A container is a platform by default. Pass kind `object` to `cont` for a cluster or a VM that holds resources.

## Colours and icons

- A box has no icon by default. Draw icons only when the user asks, or for an architecture diagram of a provider that has an icon set. Use `new Diagram(model, { icons: true })` for the generic shapes, or the vendor icons below.
- Use the official icons of a vendor only for that vendor's own products, and the newest generation in the installed draw.io (for example `aws4`, not `aws3`). Put the product name next to the icon. Do not distort or crop icons. Never use an icon of another vendor for a thing that is not that vendor's product.
- Colour identifies a platform that has a brand colour (Azure blue, AWS orange). The name already says it, so the legend does not list it. An object takes the colour of its platform.
- Darken a colour until it has 3:1 contrast on the background. Text has 4.5:1 contrast.
- Use a person shape for a person.

## Generate the XML

- `scripts/gen.js`: `new Diagram(model, { sx, sy, auto: true })`, `cont(name, label, color, rect, parent, align, kind, skip)` for containers, `show(key, [cx, cy], parent)` for a model element, `link(id)` for a model relation, `legend(lineItems, { object: 'Service' })`, `write(file, title)`. Text widths come from an estimate per glyph class (narrow 0.3 em, wide 0.86 em, capitals 0.68 em, digits 0.6 em, others 0.55 em).
- A script gives rough centres. `write` sizes the boxes, places them on the grid, fits the containers, routes the arrows and draws the legend. `sx` and `sy` scale the centres of one diagram.
- In `auto` mode `write` picks the sides and the routes. Without it, name the sides: `link(id, 'b', 't')`, a position `b:0.25`, `mid` for the turn of a route and `out` for a U-route.
- `write` checks: children inside their container, overlaps, touching boxes, text height, a source and a date in the model, arrow crossings, arrows through boxes, arrows that do not end on a border, a label on a border, a title, a box or another arrow, arrows through a container title, colour contrast, the smallest text at the delivered width, end segments shorter than 20 px.
- `write` fixes by itself: a long container title breaks into two lines, a straight arrow shifts sideways to clear a title, and a label slides along its arrow to clear other lines.
- `write` reads the emitted XML back and compares it with the model: every box and every arrow is there, none is extra. `DIAGRAM_ELK=1` prints the size, corners and crossings that ELK (elkjs, pinned in `package.json`, run `npm install` in this folder) reaches for the same diagram. Use it as a second opinion only.
- Never guess `mxgraph.*` shape names. Look them up with `find-shapes.js` of the drawio skill.

## Review

Three gates come before any score:

1. Accuracy: every box and arrow matches the model. A wrong or invented fact fails the diagram at once.
2. The checks of the generator: a warning is a finding. A failed export or an unreadable PNG is never a pass.
3. The ask: the diagram answers the question of the user, in the right view type.

Then score six areas from 1 to 5. A 4 and a 2 sit between the anchors.

| Area | A 5 means |
| ---- | --------- |
| Purpose | One question, answered by the right view type. |
| Clarity | The main flow reads in one pass. Hierarchy and grouping are obvious. |
| Labels | Every box has a name and a role. Every arrow has an intent. No jargon. |
| Craft | Equal boxes, a grid, centred arrows, few corners, no overlaps. |
| Consistency | Categories, colours and legend match the other diagrams of the set. |
| Fit for place | The smallest text reads at the delivered width. The figure fits the page. |

- Ship when every area is 4 or more.
- Fix, then ship when no area is below 3 and each must-fix is concrete.
- Rework when Purpose is 2 or less, or any area is 1.
- A 2 in another area: fix it and review again.

The review has at most 12 notes, ranked. Each note is MUST-FIX or NICE-TO-HAVE. Name the strengths to keep.

- The reviewer judges and does not fix. Never score a diagram from the notes of its maker.
- For a set of diagrams use one fresh agent that sees only the PNGs and the model. Tell the user the cost first when it is more than one agent. Otherwise review it yourself with the same rubric and say so.
- Repair loop: export, look at the PNG, fix, export again. Stop after 2 rounds of fixes, then show the user. Count only the rounds that fix a defect.

## Feedback on a diagram

- Each time the user gives feedback on a diagram, ask: which rule, check or default of this skill would have prevented it? Change the skill (`SKILL.md` or a check in `gen.js`) in the same turn, and name the change in one line.
- Prefer a check in `gen.js` that measures the defect over a rule in prose.
- Fix the diagram and the skill. Never fix only the diagram.

## When you change something

- After each change of a box, a container, a size or a position, check what is connected (arrows in and out) and what is contained or contains (children and parents). Look at their placing after the change: arrow ends, padding, gaps, neighbours.
- Run `write` again and read every warning, also the ones for elements next to the one you changed. The generator measures arrow ends on borders, containment, overlaps and gaps.
- Look at the PNG of every diagram that uses the changed element.

## Publish on Confluence

- Delete every generated file (`.drawio`, `.png`, previews in the scratchpad) in the same turn as the upload, without asking. Never offer to delete them later. Keep a file only when the diagram has no destination to upload to. Let the view scripts write to the scratchpad of the session (a folder outside the project, no prompt on delete), not to a folder of the project. Delete the files when the run is done.
- A diagram that goes to Confluence or Notion needs no copy on disk. Write the `.drawio` and the PNG to the scratchpad, upload, then delete them. The uploaded PNG holds the draw.io XML. Keep only the sources (model and view scripts) in the project. Keep a file on disk only when the user asks.
- Export with the draw.io desktop CLI: `draw.io -x -f png -e -b 10 -s 1.5 -o <name>.drawio.png <name>.drawio`. The `-e` flag embeds the XML, so the PNG stays editable in draw.io.
- Upload only the PNG as a page attachment: `createConfluenceAttachment` returns a `curl` command, run it. One token can upload several files. A file with the same name becomes a new version. Do not upload the `.drawio` file, because the PNG holds it.
- Never put a diagram in a collapsible section (expand macro): Confluence search and Ctrl+F skip its text. Use a headline, one sentence, the diagram, then the next headline.
- Embed the PNG with `media-single`: `data-id` is the `fileId` of the upload, `data-collection` is `contentId-<page id>`, `data-alt` describes the diagram. Add no "editable sources" section.
- The Atlassian connector cannot delete an attachment. To start clean, create a new page and let the user delete the old one.
- The draw.io macro of Confluence keeps its diagrams in its own store. The API cannot create it. Mermaid does not render without a macro. Use neither.
