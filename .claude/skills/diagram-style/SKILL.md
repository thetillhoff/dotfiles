---
name: diagram-style
description: House style for architecture and C4 diagrams (draw.io) and how to publish them on Confluence. Use whenever you draw, redraw or review a diagram of systems, networks or components, or put a diagram on a Confluence page. Applies on top of the drawio:drawio skill, which makes the file.
---

# Diagram style

Apply these rules to every diagram. Check them against the exported PNG, not against the XML.

## Layout

- Flow left to right (UI left, logic middle, data right) or top to bottom. Choose the direction that fits a Confluence page: a deep or a broad hierarchy goes vertical.
- Pick one space unit per diagram, an easy number (20, 40, 50 or 100). Every gap, box size and position is a multiple of it.
- Split by the C4 levels (context, containers, components) when one diagram gets too dense.
- Put a horizontal arrow where it has room: the gap must be wider than its label plus 2 units.

## Containers

- A thing that holds resources is a container: a cloud, a DNS provider, a project, a cluster. Draw it as a labeled box and put its resources inside. A DNS provider holds its records, a cloud holds its servers.
- An arrow ends at a resource inside the container (load balancer, elastic IP, VM, record), not at the container box.
- Give the container a border color and a light fill of the same color with an alpha (`fillColor=<color>;fillOpacity=10`).

## Shapes and colors

- Use an icon for a person or user. Look up icons with `find-shapes.js` of the drawio skill. Never guess `mxgraph.*` names.
- Use one color or icon per component type: a load balancer looks different from a server, a database, a firewall or an external system. Use the same type colors in all diagrams of one set.

## Arrows

- Name every arrow. A label must never hide the arrow or the line: no label background on a straight horizontal line, and more space when the label is wide.
- Different line types (solid, dashed) need a legend.
- Draw the legend as a labeled container with one short horizontal sample line per type. Put the label right of the line, not on it. Put it in a free corner. If no corner is free, put it below the content.

## Generate the XML

- `scripts/gen.js` builds a `.drawio` from unit coordinates: containers (`cont`), typed resources with icons and light fills (`res`), named arrows with waypoints (`edge`), and a legend (`legend`). Every position is a multiple of the 40 px unit. Copy it next to your diagram script and `require` it.
- Icons are the vector `mxgraph.alibaba_cloud.*` stencils, one family, no network at export. Look up others with `find-shapes.js`.
- A label on a vertical arrow sits beside the line (`voff`, `left`). A label on a horizontal arrow sits above it (`h`). `lx` moves a label along a multi-segment arrow.
- Keep a label off container borders and titles. Right-align a container title when an arrow crosses it.
- Split a diagram that needs more than about 40 units in one direction.

## Publish on Confluence

- Export with the draw.io desktop CLI: `draw.io -x -f png -e -b 10 -s 1.5 -o <name>.drawio.png <name>.drawio`. The `-e` flag embeds the XML, so the PNG stays editable in draw.io. Look at the PNG before upload.
- Upload the PNG and the `.drawio` as page attachments: `createConfluenceAttachment` returns a `curl` command, run it. One token can upload several files. A file with the same name becomes a new version.
- Embed the PNG with `media-single`: `data-id` is the `fileId` of the upload, `data-collection` is `contentId-<page id>`. List the `.drawio` files in a `media-group`.
- The draw.io macro of Confluence keeps its diagrams in its own store. The API cannot create it. Do not promise the macro.
- Mermaid does not render in Confluence without a macro. Do not use it there.
- Docker export of draw.io can be denied by the permission classifier. The installed desktop CLI does the same job.
