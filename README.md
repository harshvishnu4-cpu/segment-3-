# Communication Skills

Plain HTML, CSS and JavaScript. No build step.

| Folder | What it is |
|---|---|
| `index.html`, `home/` | The home page: the orbit of ten segments. `home/registry.js` lists the segments that can be opened. |
| `segment-3/` | Segment 3: Ask Again, The Senior's Directions, Find Room 12. Also holds the shared design system, three.js and GSAP used by the home page. |
| `segment-7/` | Segment 7: Meet Meera. |

Every segment has its own folder. To add one, create `segment-N/`, add an entry to `home/registry.js`, and link back to the home page with `href="../"`.

## Run it

```bash
python3 -m http.server 5173
```

Open <http://localhost:5173>. VS Code "Go Live" from this folder works too.

## Hosting

Vercel publishes the whole repository (`vercel.json`). The project's Root Directory setting must be empty.
