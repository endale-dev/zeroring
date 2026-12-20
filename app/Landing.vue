<script setup lang="ts">
import { ArrowRight, Moon, Sun, Github } from "lucide-vue-next";
const ui = useLayout();
import { cpus, repo } from "./cpus";
</script>
<template>
  <main class="landing" :class="{ light: ui.options.light }">
    <header class="flex items-center">
      <strong class="brand flex items-center"
        ><img src="/mark.svg" width="28" alt="" />ZeroRing</strong
      >
      <a class="ml-auto muted" href="/credits">Credits</a
      ><a
        class="flex items-center gap-2 muted"
        :href="repo"
        target="_blank"
        rel="noopener"
        ><Github :size="16" />GitHub</a
      >
      <button
        title="Switch theme"
        @click="ui.options.light = !ui.options.light"
      >
        <Moon v-if="ui.options.light" /><Sun v-else />
      </button>
    </header>
    <section>
      <p class="mono accent">Online assembly playground</p>
      <h1>Choose a CPU</h1>
      <p class="intro muted">
        Write and run assembly in your browser. Set breakpoints, step through
        instructions, and watch registers and memory change.
      </p>
      <div class="cpu-grid">
        <a
          v-for="c in cpus"
          :key="c.path"
          :href="c.path"
          :style="{ '--ink': c.color }"
        >
          <div class="board">
            <svg
              viewBox="0 0 360 150"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              <g
                v-for="side in [1, -1]"
                :key="side"
                :transform="
                  'translate(180 75) scale(' + side + ' ' + side + ')'
                "
              >
                <g
                  v-for="n in 9"
                  :key="n"
                  :transform="'translate(0 ' + (n - 5) * 9 + ')'"
                >
                  <path d="M44 0h9" stroke-width="3" />
                  <path
                    :d="
                      'M53 0h' +
                      ((n % 3) * 12 + 14) +
                      'l20 ' +
                      (n - 5) * 5 +
                      'h' +
                      ((n % 4) * 17 + 22)
                    "
                    opacity=".42"
                  />
                  <circle
                    :cx="53 + (n % 3) * 12 + 14 + 20 + (n % 4) * 17 + 22"
                    :cy="(n - 5) * 5"
                    r="2.5"
                    opacity=".58"
                  />
                  <path
                    :d="'M' + (n - 5) * 9 + ' ' + (44 - (n - 5) * 9) + 'v9'"
                    stroke-width="3"
                  />
                </g>
              </g>
              <rect
                x="136"
                y="31"
                width="88"
                height="88"
                rx="6"
                fill="var(--panel)"
              />
              <rect
                x="144"
                y="39"
                width="72"
                height="72"
                rx="3"
                fill="currentColor"
                fill-opacity=".06"
                stroke-opacity=".45"
              />
              <circle cx="151" cy="46" r="1.5" fill="currentColor" />
              <text
                x="180"
                y="83"
                fill="currentColor"
                text-anchor="middle"
                stroke="none"
                style="font: 600 23px var(--code)"
              >
                {{ c.mark }}
              </text>
            </svg>
          </div>
          <div class="description">
            <h2>{{ c.name }}<ArrowRight :size="21" /></h2>
            <p class="muted">{{ c.isa }} · {{ c.target }}</p>
            <pre
              v-for="[op, args] in c.code"
              :key="op"
            ><span>{{op}}</span>{{args}}</pre>
          </div>
        </a>
      </div>
      <p class="muted note">
        Each CPU has its own files, saved in this browser.
      </p>
    </section>
    <footer class="flex items-center">
      <a href="/credits">Open-source credits</a>
      <a href="/runtime/THIRD-PARTY.txt" target="_blank" rel="noopener"
        >Third-party notices</a
      >
    </footer>
  </main>
</template>
<style scoped>
.landing {
  --violet: #c2acf4;
}
.landing.light {
  --violet: #7850af;
}
.landing {
  overflow: auto;
  background: var(--base);
}
.landing header,
.landing footer {
  padding-inline: clamp(15px, 4vw, 64px);
  height: 56px;
  background: transparent;
}
.landing footer {
  height: 40px;
  justify-content: center;
}
.landing section {
  width: min(1140px, 93%);
  margin: auto;
  padding: 46px 0 60px;
}
h1 {
  font-weight: 580;
  font-size: clamp(32px, 5vw, 43px);
  letter-spacing: -1.6px;
  margin: 8px 0 12px;
}
.intro {
  font-size: 15px;
  line-height: 1.55;
  max-width: 600px;
  margin-bottom: 26px;
}
.landing header {
  gap: 20px;
}
.landing header a:hover,
.landing footer a:hover {
  color: var(--mint);
}
.cpu-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.cpu-grid a {
  border: 1px solid var(--edge);
  border-radius: 9px;
  overflow: hidden;
  background: var(--panel);
  transition: border-color 0.16s;
}
.cpu-grid a:hover,
.cpu-grid a:focus-visible {
  border-color: var(--ink);
  outline: none;
}
.board {
  background-color: var(--editor);
  color: var(--ink);
  background-image: radial-gradient(var(--edge) 0.8px, transparent 0.9px);
  background-size: 14px 14px;
  border-bottom: 1px solid var(--edge);
}
.board svg {
  width: 100%;
  height: 135px;
}
.description {
  padding: 20px 20px 23px;
}
h2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 24px;
  font-weight: 580;
  letter-spacing: -0.6px;
}
h2 svg,
pre span {
  color: var(--ink);
}
.description p {
  margin: 6px 0 19px;
}
pre {
  line-height: 1.7;
}
pre span {
  display: inline-block;
  width: 6ch;
}
.note {
  margin-top: 21px;
}
@media (max-width: 1020px) {
  .cpu-grid {
    grid-template-columns: 1fr 1fr;
  }
  .landing section {
    max-width: 780px;
  }
  .board svg {
    height: 100px;
  }
}
@media (max-width: 640px) {
  .cpu-grid {
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  .landing section {
    padding: 25px 0;
  }
  .board svg {
    height: 78px;
  }
  .description {
    padding: 14px 10px;
  }
  .landing header {
    gap: 10px;
  }
  .description pre {
    display: none;
  }
  .description p {
    font-size: 11px;
    margin: 4px 0 0;
  }
  h2 {
    font-size: 18px;
  }
  .intro {
    font-size: 14px;
  }
  h1 {
    margin-bottom: 18px;
  }
  .description p {
    margin-bottom: 9px;
  }
}
</style>
