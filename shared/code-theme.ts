import githubLight from '@shikijs/themes/github-light'

const { tokenColors = [], ...theme } = githubLight

export const lightCodeTheme = {
  ...theme,
  name: 'site-light',
  settings: tokenColors,
  // github-light colors under 4.5:1 on the light code surface become darker shades of the same hue.
  colorReplacements: {
    '#6a737d': '#57606a',
    '#e36209': '#953800',
    '#d73a49': '#b31d28',
    '#22863a': '#116329',
  },
}
