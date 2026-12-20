<script setup lang="ts">
import { ArrowRight, Moon, Sun, Github, HardDrive } from "lucide-vue-next";
import { cpus, repo } from "./cpus";
import LoopTrace from "./LoopTrace.vue";
const ui = useLayout();
</script>
<template>
  <main class="landing" :class="{ light: ui.options.light }">
    <header>
      <nav class="wrap" aria-label="Site">
        <strong class="brand"
          ><img src="/mark.svg" width="32" height="32" alt="" />ZeroRing</strong
        >
        <a href="/examples">Examples</a>
        <a href="/credits">Credits</a>
        <a :href="repo" aria-label="GitHub" title="GitHub"
          ><Github :size="18"
        /></a>
        <button
          title="Switch theme"
          aria-label="Switch theme"
          @click="ui.options.light = !ui.options.light"
        >
          <Moon v-if="ui.options.light" /><Sun v-else />
        </button>
      </nav>
    </header>
    <div class="wrap desk">
      <section>
        <h1>Assembly playground</h1>
        <p class="intro">
          Run and debug assembly in your browser. Set breakpoints, step through
          instructions and inspect registers and memory.
        </p>
        <h2>Choose a CPU</h2>
        <nav aria-label="Assembly editors" class="list">
          <a
            v-for="c in cpus"
            :key="c.path"
            :href="c.path"
            :aria-label="c.name + ' assembly editor, ' + c.isa"
          >
            <strong>{{ c.name }}</strong>
            <span>{{ c.isa }}<i>/</i>{{ c.target }}</span>
            <ArrowRight :size="18" />
          </a>
        </nav>
      </section>
      <LoopTrace />
    </div>
    <footer>
      <div class="wrap">
        <span><HardDrive />Files are saved in this browser.</span>
        <a href="/examples">How the loop works</a>
        <a href="/runtime/THIRD-PARTY.txt">License notices</a>
      </div>
    </footer>
  </main>
</template>
<style scoped>
.landing {
  --rule: #353a3d;
  --base: #101213;
  --editor: #171a1b;
  --edge: #2b3032;
  --text: #f1f2ef;
  --muted: #a1a9ad;
  --mint: #95e0c1;
  overflow: auto;
}
.landing.light {
  --rule: #c7cecb;
  --base: #f9faf7;
  --editor: #f0f3ee;
  --edge: #d3dad5;
  --text: #1c2423;
  --muted: #54615f;
  --mint: #10644d;
}
.wrap {
  width: min(1050px, 89%);
  margin-inline: auto;
}
.landing header,
.landing footer {
  background: transparent;
  height: auto;
  padding: 0;
  overflow: visible;
}
header nav,
.brand,
footer div,
footer span {
  display: flex;
  align-items: center;
}
header nav {
  height: 75px;
  gap: 27px;
  color: var(--muted);
  font-size: 14px;
}
.landing .brand {
  color: var(--text);
  margin-right: auto;
  font-size: 20px;
  letter-spacing: -0.8px;
  gap: 10px;
}
.landing header button {
  margin: 0 -6px 0 -15px;
}
header button svg {
  width: 18px;
  height: 18px;
}
header a:hover,
footer a:hover {
  color: var(--mint);
}
.desk {
  display: grid;
  grid-template-columns: 1.06fr 1fr;
  align-items: center;
  gap: clamp(50px, 8vw, 115px);
  margin-block: auto;
  padding: 68px 0 78px;
}
h1 {
  font-size: clamp(32px, 3.47vw, 46px);
  font-weight: 590;
  letter-spacing: -0.055em;
  line-height: 1.12;
}
.intro {
  color: var(--muted);
  font-size: 16px;
  line-height: 1.55;
  margin: 15px 0 34px;
  max-width: 420px;
}
h2 {
  font: 500 12px var(--code);
  color: var(--muted);
  margin-bottom: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
}
.list {
  border-top: 1px solid var(--rule);
}
.list a {
  display: grid;
  grid-template-columns: 30% 1fr auto;
  align-items: center;
  min-height: 56px;
  border-bottom: 1px solid var(--rule);
}
.list a strong {
  font-size: 19px;
  font-weight: 540;
  letter-spacing: -0.45px;
}
.list a span {
  font: 13px var(--code);
  color: var(--muted);
}
.list i {
  font-style: normal;
  margin: 0 10px;
  color: var(--muted);
  opacity: 0.55;
}
.list svg {
  color: var(--muted);
  margin-right: 4px;
  transition: transform 0.15s;
}
.list a:hover strong,
.list a:hover svg,
.list a:focus-visible strong {
  color: var(--mint);
}
.list a:hover svg {
  transform: translateX(4px);
}
footer div {
  min-height: 62px;
  gap: 25px;
  font-size: 13px;
}
footer span {
  gap: 9px;
  margin-right: auto;
}
@media (max-width: 900px) {
  .desk {
    gap: 36px;
    grid-template-columns: 1fr 1fr;
  }
  .wrap {
    width: 92%;
  }
  .list a span {
    font-size: 12px;
  }
  .list i {
    margin: 0 5px;
  }
  .intro {
    font-size: 15px;
  }
}
@media (max-width: 760px) {
  .desk {
    grid-template-columns: 100%;
    gap: 37px;
    padding: 42px 0;
  }
  .wrap {
    width: min(90%, 510px);
  }
  header nav {
    gap: 16px;
    height: 61px;
    font-size: 13px;
  }
  .landing header button {
    margin-left: -10px;
  }
  .landing .brand {
    font-size: 17px;
    gap: 6px;
  }
  .brand img {
    width: 26px;
  }
  .intro {
    margin: 12px 0 28px;
  }
  footer div {
    flex-wrap: wrap;
    gap: 14px 20px;
    padding: 20px 0;
  }
  footer span {
    width: 100%;
  }
}
@media (max-width: 380px) {
  .list a strong {
    font-size: 16px;
  }
  .list a span {
    font-size: 11px;
  }
  header nav {
    gap: 11px;
  }
  header a[aria-label="GitHub"] {
    display: none;
  }
  h1 {
    font-size: 29px;
  }
}
</style>
