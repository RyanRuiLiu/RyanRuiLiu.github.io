<script setup lang="ts">
import { t } from "../../i18n";
import { ref, onMounted, onUnmounted } from "vue";
import { headerConfig } from "../../config";
import { initTheme, toggleTheme } from "../../scripts/theme";
const props = defineProps<{ pathname: string }>();
const isHome = props.pathname === "/";
const isDark = ref(false);
const brandTitle = headerConfig.title;
const typedCount = ref(brandTitle.length);
let brandTimer: ReturnType<typeof setTimeout> | undefined;
const scheduleBrand = (step: () => void, delay: number) => {
  brandTimer = setTimeout(step, delay);
};
const typeBrand = () => {
  if (typedCount.value < brandTitle.length) {
    typedCount.value += 1;
    scheduleBrand(typeBrand, 120);
    return;
  }
  scheduleBrand(eraseBrand, 2400);
};
const eraseBrand = () => {
  if (typedCount.value > 0) {
    typedCount.value -= 1;
    scheduleBrand(eraseBrand, 60);
    return;
  }
  scheduleBrand(typeBrand, 600);
};
const isAtTop = ref(true);
const menuOpen = ref(false);
const active = (url: string) =>
  url === "/" ? props.pathname === "/" : props.pathname.startsWith(url);
const handleScroll = () => {
  isAtTop.value = window.scrollY < 48;
};
const toggle = () => {
  isDark.value = toggleTheme() === "dark";
};
const openSearch = () => {
  menuOpen.value = false;
  window.dispatchEvent(new Event("kanade:search"));
};
const handleKey = (event: KeyboardEvent) => {
  if (event.key === "Escape") menuOpen.value = false;
};
onMounted(() => {
  isDark.value = initTheme() === "dark";
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("keydown", handleKey);
  if (
    isHome &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    scheduleBrand(eraseBrand, 1600);
  }
});
onUnmounted(() => {
  clearTimeout(brandTimer);
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("keydown", handleKey);
});
</script>

<template>
  <header
    class="nav-header"
    :class="{ scrolled: !isAtTop, 'menu-open': menuOpen }"
  >
    <div class="nav-inner shell">
      <a
        href="/"
        class="brand"
        :class="{ 'brand--loop': isHome }"
        :aria-label="t('nav.brandHome', { site: headerConfig.title })"
        ><span class="brand-flower">✿</span>
        <span class="brand-typing">
          <span class="brand-placeholder" aria-hidden="true"
            >{{ headerConfig.title }}.</span
          >
          <span class="brand-typed" aria-hidden="true"
            >{{ headerConfig.title.slice(0, typedCount)
            }}<span class="brand-caret">.</span></span
          >
        </span></a
      >
      <nav
        id="main-navigation"
        :aria-label="t('nav.main')"
        :class="{ expanded: menuOpen }"
      >
        <a
          v-for="item in headerConfig.navLinks"
          :key="item.url"
          :href="item.url"
          :aria-current="active(item.url) ? 'page' : undefined"
          :class="{ active: active(item.url) }"
        >
          <span :class="item.icon" aria-hidden="true"></span
          ><span>{{ item.name }}</span>
        </a>
      </nav>
      <div class="nav-actions">
        <button
          :aria-label="t('nav.search')"
          :title="t('nav.searchHint')"
          @click="openSearch"
        >
          <span class="icon-[lucide--search]"></span>
        </button>
        <button
          :aria-label="isDark ? t('nav.light') : t('nav.dark')"
          :title="t('nav.theme')"
          @click="toggle"
        >
          <span
            :class="isDark ? 'icon-[lucide--moon]' : 'icon-[lucide--sun]'"
          ></span>
        </button>
        <button
          class="menu-toggle"
          :aria-expanded="menuOpen"
          aria-controls="main-navigation"
          :aria-label="menuOpen ? t('nav.closeMenu') : t('nav.openMenu')"
          @click="menuOpen = !menuOpen"
        >
          <span
            :class="menuOpen ? 'icon-[lucide--x]' : 'icon-[lucide--menu]'"
          ></span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.nav-header {
  --brand-caret: #b6d7f5;
  position: fixed;
  inset: 0 0 auto;
  height: 70px;
  z-index: 40;
  color: #fff;
  transition:
    background 0.25s,
    color 0.25s,
    box-shadow 0.25s;
}
.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  width: 100%;
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font: 600 27px var(--font-display);
  letter-spacing: -0.8px;
  white-space: nowrap;
}
.brand-flower {
  font-size: 29px;
  font-family: var(--font-body);
  font-weight: 400;
  letter-spacing: normal;
}
.brand-typing {
  position: relative;
  display: block;
}
.brand-placeholder {
  opacity: 0;
  user-select: none;
  pointer-events: none;
}
.brand-typed {
  position: absolute;
  left: 0;
  top: 0;
  white-space: nowrap;
}
.brand-caret {
  color: var(--brand-caret);
}
.brand--loop .brand-caret {
  animation: brand-caret 1s steps(1, end) infinite;
}
@keyframes brand-caret {
  0%,
  49.99% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .brand--loop .brand-caret {
    animation: none;
  }
}
nav {
  display: flex;
  gap: 15px;
  padding-left: 0;
}
nav a {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 22px 13px;
  font-size: 15px;
  opacity: 0.85;
}
nav a:hover,
nav a.active {
  opacity: 1;
}
nav a > span:last-child {
  position: relative;
}
nav a.active > span:last-child::after {
  content: "";
  position: absolute;
  bottom: -9px;
  left: 0;
  width: 100%;
  height: 3px;
  border-radius: 2px;
  background: currentColor;
}
.nav-actions {
  display: flex;
  gap: 10px;
}
.nav-actions button {
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  font-size: 19px;
}
.nav-actions button:hover {
  background: #ffffff25;
  transform: rotate(-8deg);
}
.nav-header.scrolled,
.nav-header.menu-open {
  background: color-mix(in srgb, var(--card) 92%, transparent);
  color: var(--text);
  backdrop-filter: blur(18px);
  box-shadow: 0 3px 18px #1f23280f;
}
.scrolled nav a.active,
.scrolled .brand-flower {
  color: var(--accent);
}
.nav-actions .menu-toggle {
  display: none;
}
@media (max-width: 760px) {
  .nav-header {
    height: 62px;
  }
  .brand {
    font-size: 25px;
  }
  .nav-actions {
    gap: 5px;
  }
  .nav-actions .menu-toggle {
    display: grid;
  }
  nav {
    display: none;
  }
  nav.expanded {
    display: flex;
    flex-direction: column;
    gap: 0;
    position: absolute;
    inset: 62px 12px auto;
    padding: 9px;
    border-radius: 0 0 16px 16px;
    border: 1px solid var(--line);
    background: var(--card);
    color: var(--text);
    box-shadow: var(--shadow);
  }
  nav a {
    padding: 12px 18px;
    border-radius: 8px;
  }
  nav a.active {
    background: var(--accent-soft);
    color: var(--accent);
  }
  nav a.active > span:last-child::after {
    display: none;
  }
}
@media (min-width: 760px) and (max-width: 990px) {
  nav {
    gap: 7px;
  }
  nav a {
    font-size: 14px;
  }
}
</style>
