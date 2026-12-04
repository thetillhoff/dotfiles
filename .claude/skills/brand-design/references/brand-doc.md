# Brand doc

`BRAND.md` next to the assets (in a monorepo: in the service that owns them).
One page. Link it from the README. Delete a section that has nothing to say.

Point to the token file for values: a copied hex code goes stale.

````markdown
# Brand: <name>

## Idea

<What the product is. What the mark stands for, one line per shape.>

## Mark

| Variant | File | Use for | Minimum size |
| ------- | ---- | ------- | ------------ |

- Clear space: <unit of the mark>.
- Do not: <the 2 or 3 mistakes that are likely here>.

## Colour

Source: `<token file>`. Brand colour: `<token>`, used for <job>.

## Type

<Families, weights, licence, where the files are.>

## Export

`<command that rebuilds PNG, ICO and preview image from the sources>`

## Decisions

- <what, why, what would reopen it>
````

Do not rebuild a design-system doc here: spacing, components and motion belong
to the design system of the product.
