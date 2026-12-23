# Static Markdown

Each page links to its Markdown file with `<link rel="alternate" type="text/markdown">`. Page URLs serve HTML even when the request includes `Accept: text/markdown`.

| Page | Markdown |
| --- | --- |
| `/` | `/index.md` |
| `/posts` | `/posts.md` |
| `/posts/<slug>` | `/posts/<slug>.md` |
| `/talks` | `/talks.md` |

Use `/llms.txt` for the page index and `/llms-full.txt` for the full text. The static archive lists all posts regardless of tag filters.

Nuxt AI Ready generates Markdown from Nuxt Content. This preserves code languages and file names. The `ai-ready:page:markdown` hook in `modules/page-markdown/` expands the home page and post list components at build time.

Run `pnpm test:agent` after `pnpm build` to check the links and file contents. Set `BLOG_URL` to check a deployed copy of the same build.
