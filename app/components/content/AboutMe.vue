<template>
  <section class="hero" aria-labelledby="hero-title">
    <h1 id="hero-title" class="display-text text-[clamp(3rem,9vw,6.5rem)] leading-[1.15]">
      Han is building <a
        href="https://github.com/hannoeru"
        class="underline decoration-[.045em] underline-offset-[.12em] [text-decoration-skip-ink:none] decoration-muted-light dark:decoration-muted-dark transition-colors duration-150 hover:decoration-heading-light dark:hover:decoration-heading-dark"
        target="_blank"
        rel="noopener noreferrer"
      >developer tools</a> in Tokyo.
    </h1>
    <ul class="flex flex-wrap gap-x-6 gap-y-2 list-none p-0 mt-6 mb-16 small-label underline-links max-sm:mb-12">
      <li><NuxtLink to="/posts">Read posts</NuxtLink></li>
      <li><NuxtLink to="/talks">Talks</NuxtLink></li>
    </ul>
    <div class="reading-column mb-16 max-sm:mb-12">
      <slot />
    </div>
    <p class="small-label heading-color mb-4">
      Software Engineer · Tokyo, Japan
    </p>
    <div class="small-label">
      <p id="open-source" class="body-color">
        Open source
      </p>
      <ul class="flex flex-col list-none m-0 p-0 underline-links" aria-labelledby="open-source">
        <li><a href="https://github.com/hannoeru/vite-plugin-pages" target="_blank" rel="noopener noreferrer">vite-plugin-pages</a></li>
        <li><a href="https://unocss.dev/" target="_blank" rel="noopener noreferrer">UnoCSS</a></li>
        <li>
          <a
            href="https://github.com/hannoeru"
            class="muted"
            target="_blank"
            rel="noopener noreferrer"
          >More</a>
        </li>
      </ul>
    </div>
  </section>
</template>
