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
    <div class="reading-column mb-16 max-sm:mb-12">
      <slot />
    </div>
    <p class="small-label heading-color mb-4">
      Software Engineer · Tokyo, Japan
    </p>
    <div class="grid grid-cols-2 gap-x-8 small-label [@media(max-width:560px)]:grid-cols-1 [@media(max-width:560px)]:gap-y-6">
      <ul class="hero-link-list">
        <li><NuxtLink to="/posts">Read posts</NuxtLink></li>
        <li><NuxtLink to="/talks">Talks</NuxtLink></li>
      </ul>
      <div>
        <p id="open-source" class="body-color">
          Open source
        </p>
        <ul class="hero-link-list" aria-labelledby="open-source">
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
    </div>
  </section>
</template>
