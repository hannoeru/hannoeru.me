<template>
  <div class="w-[min(calc(100%-3rem),68rem)] mx-auto [@media(max-width:560px)]:w-[calc(100%-2.5rem)]">
    <a href="#main-content" class="fixed top-3 left-3 py-[.65rem] px-4 canvas-surface heading-color small-label underline z-100 translate-y-[-200%] focus:translate-y-0">Skip to content</a>
    <AppHeader />
    <main id="main-content" tabindex="-1" class="focus:outline-none">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>
