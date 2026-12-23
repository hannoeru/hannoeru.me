**[hannoeru.me](https://hannoeru.me)**

my personal website powered by [Nuxt v4](https://nuxt.com/)

## Build and preview

Run `pnpm dev` for Nuxt development. Run `pnpm build` or `pnpm generate` to prerender the site into `.output/public`. The Cloudflare Vite plugin packages those files and the existing Worker as Build Output in `.cloudflare/output`.

Run `pnpm preview` to serve that build locally with Cloudflare's redirect and 404 rules. On page routes the Worker serves the matching Markdown file when the request prefers `text/markdown`. Run `pnpm test:seo` and `pnpm test:agent` to check the built site.

## Cloudflare Workers Builds

Use these commands for the `blog` Worker from the repository root.

| Setting | Command |
| --- | --- |
| Build | `pnpm build` |
| Production deploy | `pnpm run deploy` |
| Non-production deploy | `pnpm run deploy:preview` |

After the build, run `pnpm run deploy --dry-run` to validate the package locally. The deploy scripts use [cf with prebuilt output](https://developers.cloudflare.com/cf/projects/#deploy-a-prebuilt-build) so Nuxt keeps its static preset. The preview script repackages the same static files with Cloudflare's preview flag.

## Notes

- `pnpm install` links skills from the pinned `nuxt-skills` dependency into `.agents/skills/` as `pnpm-*`. The approval is in `pnpm-workspace.yaml`.
- `@nuxt/docs` contains local Nuxt docs. Keep its exact version equal to the resolved `nuxt` version when you update dependencies.
- DevTools beta uses the nightly package with Devframe's MCP server. MCP is for development only. Run `pnpm dev`, press **Shift+Alt+D**, and approve the connection with the code in the terminal. Trust the project in pi so it reads `.pi/mcp.json`. Keep pi and the dev server on the same machine. Never expose the endpoint through a tunnel. Two overrides in `pnpm-workspace.yaml` pin published kit and assets packages because the locked nightly references unpublished versions.

<br>

<samp>code is licensed under <a href='./LICENSE'>MIT</a>,<br> words and images are licensed under <a href='https://creativecommons.org/licenses/by-nc-sa/4.0/'>CC BY-NC-SA 4.0</a></samp>.
