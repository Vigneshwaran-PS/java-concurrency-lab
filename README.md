# Learning Lab

A static site for everything I am learning, organized by subject. Open `index.html` in a browser, or serve the folder with any static server.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Home page. Subjects, their guides, and planned subjects. |
| `guides/` | One HTML page per guide, plus the shared sidebar (`course-nav.js`) and styles (`guides.css`). |
| `simulator.html` | Interactive experiments. Link to one with a fragment, for example `simulator.html#callable/Task%20fails`. |
| `diagrams/` | Images used by the guides and the simulator. |

Each lesson follows the same order: concept, code, expected output, step-through simulation, common mistakes.

## Add a subject or a guide

1. Write the guide as `guides/<name>.html`. Copy an existing guide for the header, sidebar and scripts.
2. Add the guide to the sidebar block (`<nav aria-label="Course topics">`) in every page under `guides/`.
3. On `index.html`, add an `<li>` to the subject's card, or copy a subject card for a new subject. Move a "Coming next" card into the subjects when you start it.
4. Links to the simulator from a guide (`../simulator.html#topic/Experiment`) automatically become embedded step-through labs.

## Publish on GitHub Pages

In repository settings, open Pages and deploy from the `main` branch, root folder. Keep the repository public on GitHub Free, or Pages is unpublished.

Old links of the form `index.html#topic/...` still work: the home page forwards them to `simulator.html`.
