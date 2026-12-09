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
- The legend covers only what a reader cannot read from a name: the category of a box (platform or object), and line types. It does not list colours or icons. Explain acronyms in the legend.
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
- Show the tag in small grey italic text under the label, as words: "verified live on 2026-12-09", "from docs on 2026-12-09", "assumed on 2026-12-09". The legend does not explain it. Draw `assumed` arrows dotted. An `assumed` box shows only the tag, because a dotted border means platform.

## Layout

- Flow left to right (UI left, logic middle, data right) or top to bottom. Choose the direction that fits the page.
- Rightsize boxes: as large as the text needs plus padding, no larger. Long text wraps. Boxes of one type have one size, set by the longest text of that type. White space belongs between groups, not inside boxes.
- A container hugs its children with one unit of padding on the left, right and bottom, also when it sits in another container. The title band is extra space on top.
- Boxes on one level (one row in a vertical flow) have the same gap between them. Different levels can use different gaps. Space inside a group is smaller than space between groups.
- Align edges. A box that is off by half a unit reads as an error.
- Arrows cross no other arrow and no box. A horizontal arrow has room for its label plus 2 units. No text overlaps other text: an arrow label never touches a container title, another label, a container border or a box.
- Arrows from one source with the same label share one label.
- Draw the legend as a labeled container below the content, one short horizontal sample per line type, the label right of the sample.

## Containers

- A thing that holds resources is a container: a cloud, a project, a cluster. Draw it as a labeled box with its resources inside. An arrow ends at a resource, not at the container box.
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

- `scripts/gen.js`: `new Diagram(model, {sx, sy})`, `cont` for containers, `show(key, [cx, cy], parent)` for a model element, `link(id, 'b', 't')` for a model relation, `legend([...])`, `write(file, title)`.
- A script gives rough centres. `write` sizes the boxes, fits the containers, routes the arrows and draws the legend. `sx` and `sy` scale the centres of one diagram.
- An arrow attaches by side (`t`, `b`, `l`, `r`), with an optional position (`b:0.25`). `mid` (0 to 1) sets where a three-segment route turns. `out` (units) sets how far a U-route leaves.
- `write` checks: same size per type, overlaps, equal gaps in a row, text height, source and date on every box and arrow, arrow crossings, arrows through boxes, boxes that touch, a label on a border, a title, a box or another arrow, arrows through a container title, colour contrast.
- `write` fixes by itself: a container title with no set alignment moves aside, or the container grows to the right, when an arrow runs through the title. A label slides along its arrow (vertical arrows: also to the left side) to clear other lines. Source tags count in the label width.
- Never guess `mxgraph.*` shape names. Look them up with `find-shapes.js` of the drawio skill.

## Review loop

- Export, look at the PNG, fix, export again. Stop after 2 rounds of your own fixes, then show the user. Count only the rounds that fix a defect.

## Feedback on a diagram

- Each time the user gives feedback on a diagram, ask: which rule, check or default of this skill would have prevented it? Change the skill (`SKILL.md` or a check in `gen.js`) in the same turn, and name the change in one line.
- Prefer a check in `gen.js` that measures the defect over a rule in prose.
- Fix the diagram and the skill. Never fix only the diagram.

## Publish on Confluence

- Export with the draw.io desktop CLI: `draw.io -x -f png -e -b 10 -s 1.5 -o <name>.drawio.png <name>.drawio`. The `-e` flag embeds the XML, so the PNG stays editable in draw.io.
- Upload only the PNG as a page attachment: `createConfluenceAttachment` returns a `curl` command, run it. One token can upload several files. A file with the same name becomes a new version. Do not upload the `.drawio` file, because the PNG holds it.
- Never put a diagram in a collapsible section (expand macro): Confluence search and Ctrl+F skip its text. Use a headline, one sentence, the diagram, then the next headline.
- Embed the PNG with `media-single`: `data-id` is the `fileId` of the upload, `data-collection` is `contentId-<page id>`, `data-alt` describes the diagram. Add no "editable sources" section.
- The Atlassian connector cannot delete an attachment. To start clean, create a new page and let the user delete the old one.
- The draw.io macro of Confluence keeps its diagrams in its own store. The API cannot create it. Mermaid does not render without a macro. Use neither.
