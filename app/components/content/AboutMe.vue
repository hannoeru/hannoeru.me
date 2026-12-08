<template>
  <section class="hero" aria-labelledby="hero-title">
    <h1 id="hero-title" class="hero-title">
      Han is building <a
        href="https://github.com/hannoeru"
        class="hero-link"
        target="_blank"
        rel="noopener noreferrer"
      >developer tools</a> in Tokyo.
    </h1>
    <p class="hero-status">
      Software Engineer · Tokyo, Japan
    </p>
    <div class="hero-links">
      <ul class="hero-link-list">
        <li><NuxtLink to="/posts">Read posts</NuxtLink></li>
        <li><NuxtLink to="/bookmarks">Bookmarks</NuxtLink></li>
        <li><a href="/feed.xml">RSS</a></li>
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
