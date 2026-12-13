# Dark typographic design

## Reference

The owner supplied two screenshots of another person's site: a home page and a post list. The site copies their visual style only. It does not copy the other person's name, text, places, employers, or audio player.

The style has these parts:

- A near-black page.
- A large grotesk face for page titles and the home hero.
- A wide-tracked monospace face for all other text.
- Underlined links.
- No color accent. Size, gray levels, and underlines show the hierarchy.
- Left-aligned content with a lot of vertical space.

## Tokens

`uno.config.ts` defines the colors in `theme.colors`. Utilities in the Vue files apply them. Shortcuts in the same file group the utilities that two or more places use.

| Token | Dark | Light |
| --- | --- | --- |
| canvas | `#111111` | `#f3f2ef` |
| code | `#181818` | `#e9e8e4` |
| panel | `#1a1a1a` | `#e6e5e1` |
| hover | `#1c1c1c` | `#e8e7e3` |
| line | `#2e2e2e` | `#cfcdc8` |
| body | `#e8e8e8` | `#1c1c1c` |
| muted | `#8a8a8a` | `#66655f` |
| heading | `#f2f2f2` | `#111111` |
| accent | `#f2f2f2` | `#111111` |
| highlight | `#ffffff0f` | `#0000000d` |

The selection color is `#8a8a8a55`. The accent is the same as the heading color. Focus outlines and highlighted code lines use it.

Dark is the default theme. `colorMode.preference` and `colorMode.fallback` are `'dark'`. The theme toggle in the header changes the theme. The `theme-color` and `msapplication-TileColor` meta tags are `#111111`.

### Contrast

These are WCAG 2 contrast ratios from the token values:

| Pair | Dark | Light |
| --- | --- | --- |
| muted on canvas | 5.47:1 | 5.22:1 |
| muted on code | 5.14:1 | 4.77:1 |
| muted on panel | 5.04:1 | 4.64:1 |
| body on canvas | 15.41:1 | 15.22:1 |
| heading on canvas | 16.87:1 | 16.87:1 |

All pairs are at least 4.5:1.

Code blocks use Shiki. The dark theme is `github-dark-default`. The light theme is `github-light` with the `colorReplacements` in `shared/code-theme.ts`. These replacements change the comment gray, orange, red, and green to darker shades of the same hue. Without them, these colors are 2.85:1 to 3.93:1 on the light code surface. `tests/code-contrast.test.ts` checks that the text, comment, keyword, variable, tag, string, constant, and entity colors are at least 4.5:1 on the light code surface and on a highlighted line.

## Type

The site loads Geist (400, 500) as `font-sans` and Geist Mono (400, 500) as `font-mono` from Google Fonts.

| Role | Style |
| --- | --- |
| Base text (the `<body>` classes in `app/app.vue`) | Geist Mono, `.9375rem`, letter spacing `.04em`, line height 1.8 |
| Display (`display-text`): home hero, page titles, post titles in lists, prose headings | Geist, weight 400, letter spacing `-.03em`, heading color. Prose `h2` to `h6` use weight 500. |
| Small labels (`small-label`): navigation, section labels, list totals, year headings, footer, tags | Geist Mono, `.8125rem`, uppercase, letter spacing `.08em` |
| Dates and talk details (`post-time`) | Same size and spacing as small labels, but not uppercase. The format of dates is `YYYY.MM.DD`. |
| List titles (`entry-title`): post and talk titles | Geist, `1.25rem`, weight 400, heading color, 1px muted underline. The older and newer post links use the same `title-link` style at `1.125rem`. |

Text in Chinese, Japanese, or Korean has a letter spacing of 0. The important `:lang(zh)`, `:lang(ja)`, and `:lang(ko)` rule in the `<body>` classes applies to each post row and article with one of these `lang` values. It also overrides the tracking of titles in these elements.

The font stylesheet does not block rendering. A `preload` link loads the Google Fonts CSS. Its `onload` handler then adds a stylesheet link. Unhead does not manage that second link. Unhead resets the attributes of the links that it manages, so a `media="print"` link that changes to `media="all"` on load goes back to `print`. With that pattern, the web fonts never apply.

## Layout

- The page shell in `app/layouts/default.vue` is `min(100% - 3rem, 68rem)` wide and centered. Under 560px, it is `100% - 2.5rem` wide.
- The reading column (`reading-column`) is 40rem wide at most. Articles, the post list, and the home biography use it. The home hero uses the full shell width.
- The header shows HOME, POSTS, and TALKS as labels. Links that are not current are muted and underlined, and they change to the heading color on hover. The current link uses the heading color and has no underline. On an article page, POSTS is the current link and has `aria-current="true"`. The home page has no header navigation. The search and theme buttons are at the right on all pages.
- The search button opens the command palette (`CommandPalette.vue`). It has one input and one list with two groups: commands (Home, Posts, Talks, Toggle theme) and posts. The input filters both groups. The arrow keys move the highlight and Enter runs the highlighted row. Post rows are links, so a modifier click opens the post in a new tab. The site has no single-key shortcuts.

## Pages

### Home

`AboutMe.vue` is the hero. It contains:

1. The heading "Han is building developer tools in Tokyo." "developer tools" links to Han's GitHub profile. The heading size is `clamp(3rem, 9vw, 6.5rem)`. The link underline is `.045em` thick, in the muted color, and becomes the heading color on hover.
2. Read posts and Talks on one line. The line wraps when it has no space.
3. The biography from `content/index.md`. It is the slot of `::about-me`.
4. The status line "Software Engineer · Tokyo, Japan".
5. The label "Open source", then a vertical list with vite-plugin-pages, UnoCSS, and a muted More link.

The Markdown version of the home page has the same order.

The avatar is not on the page. `public/avatar.png` stays because the SEO image tags use it.

### Lists

The post list and the talk list use the same design and the same shortcuts in `uno.config.ts`:

- The page title uses the display style at `clamp(2.75rem, 6vw, 4.5rem)`. The total (`list-total`), such as `35 POSTS`, is next to the title.
- Each year group (`list-group`) starts with an `h2` (`list-group-heading`). The year is at the left in the heading color. The count, such as `4 POSTS`, is at the right in the muted color. A 1px line-color border is under the heading.
- Each row (`entry`) shows the muted date, then the title (`entry-title`) as the only link, then the description (`entry-description`).
- Rows have no thumbnails and no "read more" link.

### Post list

- `usePostArchive` loads the posts once. The total next to the title and the list share its data.
- With a tag filter, the total changes to a status such as `1 of 35 posts tagged OPNsense`. It has `role="status"`. The tag filter shows next to it.
- A row shows the description only when it does not repeat the title.

### Talks

- `content/talks.md` is plain Markdown with no component. Talks are grouped by year, newest first. Each year is an `##` heading. Each talk is an `###` heading that links to its slides on talks.hannoeru.me, then a line with the date, the event, and the language, then a description.
- `talkYears` in `app/utils/talks.ts` changes the Markdown body into year groups for the list. It keeps the heading ids, so the old fragment links work. Each year and talk heading has the same `#` self-link as other content headings. It throws an error when a talk does not have this structure, so the build cannot drop content.
- A talk row shows the date, then the title that links to the slides, then the event and language in the date style, then the description.
- The Markdown version of the page is the source Markdown.

### Article

- The date is above the title. The title size is `clamp(2.25rem, 5vw, 3.5rem)`.
- Prose links use the heading color and a 1px muted underline.
- Blockquotes have a left border in the line color and muted text.
- Tables, code panels, and the table of contents use 1px line-color borders and no rounded corners.
- Tags are underlined small labels.
- The older and newer post links have no boxes. Each one has a small label and an underlined title.

### Footer

The footer has GitHub, X, and RSS as underlined small labels on one line. Pages other than home also have a lowercase `cd ..` link on its own line above them. The license line is below them in muted `.75rem` text.

## Verification

`pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` pass.

`tests/unocss.test.ts` generates CSS from the Vue files with the installed UnoCSS generator. It checks these items:

- Every color token in both themes. It also checks that the old green accent is gone.
- The Geist and Geist Mono font stacks, the base text size and spacing, and the CJK letter-spacing reset.
- The display, label, and date styles.
- The link underlines and hover colors.
- Post rows without thumbnails, and one shared list design for posts and talks with no "read more" links.
- The current navigation link without an underline.
- The 560px rules for the shell, code lines, and the copy button.
- Focus outlines, selection, scrollbars, and reduced motion.
- That each shortcut has two or more uses in the Vue files or in other shortcuts.

The pages were checked in a local dev server with Chromium at 1440px and 390px wide, in the dark and light themes. The checked pages are `/`, `/posts`, `/posts/install-cloudflared-opnsense`, and `/posts/proxmox-lxc-install-docker-compose`. The last post has Chinese text and code blocks. The checks found these results:

- Geist and Geist Mono load. They stay loaded after a client-side navigation, and the page has one font stylesheet link.
- No page has horizontal overflow at either width.
- The post list has 35 rows, no images, and no nested links. The Chinese post rows have a letter spacing of `normal`.
- The search button opens the command palette with focus in its input. A search for "cloudflared" finds one post.
- The OPNsense tag on the article filters the post list to one post.
- The theme button and the palette's Toggle theme command change the theme, and the theme stays the same after a navigation.
- The article has its table of contents, share buttons, and older and newer post links.

This is a check of the design, not a complete WCAG audit.
