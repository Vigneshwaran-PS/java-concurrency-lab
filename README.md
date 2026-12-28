# Learning Lab

A static site that explains Java concurrency, Spring and database pools with runnable code, output and simulations, organized by subject. Open `index.html` in a browser, or serve the folder with any static server.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Home page. Subjects and their guides. |
| `guides/` | One HTML page per guide, plus the shared sidebar (`course-nav.js`) and styles (`guides.css`). |
| `simulator.html` | Interactive experiments. Link to one with a fragment, for example `simulator.html#callable/Task%20fails`. |
| `diagrams/` | Images used by the guides and the simulator. |

Each lesson follows the same order: concept, code, expected output, step-through simulation, common mistakes.

## Add a subject or a guide

1. Write the guide as `guides/<name>.html`. Copy an existing guide for the header, sidebar and scripts.
2. Keep the guide sidebar focused on its own chapters. Add a card to the relevant subject group in `guides/index.html`. Include a linked h3, description, optional search keywords and actions. New subject groups need a unique ID and an h2. Search, counts, filters and pagination use this HTML.
3. For new subjects add a Home link to `guides/index.html?subject=group-id`. Keep only the four newest cards in Home’s recently added section, newest first. Update totals and sitemap.xml when publishing.
4. Links to the simulator from a guide (`../simulator.html#topic/Experiment`) automatically become embedded step-through labs.

## Publish on GitHub Pages

In repository settings, open Pages and deploy from the `main` branch, root folder. Keep the repository public on GitHub Free, or Pages is unpublished.

Old links of the form `index.html#topic/...` still work: the home page forwards them to `simulator.html`.
