# Ahmed Khaled Abd Elhakeem · portfolio

Live at **https://ahmedhosary.github.io**

A static, animated portfolio in English and Arabic. Plain HTML, CSS and JavaScript: no build step, no server, no trackers.

## Files

| File | What it is |
| --- | --- |
| `data.js` | **All the content**, in English and Arabic: texts, car makers, hardening layers, projects, jobs, skills, certifications, LinkedIn posts |
| `index.html` | Home page structure |
| `project.html` | One page per project, chosen by the address: `project.html#zero-trust-gateway` |
| `style.css` | Colours, fonts, layout, animations |
| `common.js` | Language switch, navigation, scroll effects (shared) |
| `main.js` | Home page rendering, hero simulation, hardening animation |
| `project.js` | Project page rendering and architecture animation |
| `photo.jpg` | Photo top left (also the browser tab icon) |
| `cv.pdf` | The CV behind every CV button. Replace it with the same file name. |

## Common edits (all in `data.js`)

- **Add a LinkedIn post:** add `{ title: { en: '...', ar: '...' }, date: '2027-01-05', url: 'https://www.linkedin.com/posts/...' }` to `posts`, newest first.
- **A project's code goes public:** put its GitHub link in that project's `repo: ''`.
- **A project changes status:** edit `status` and set `live: true`.

## Preview locally

Double-click `index.html`.
