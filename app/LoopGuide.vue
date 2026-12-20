<script setup lang="ts">
import { ArrowLeft, ArrowRight } from "lucide-vue-next";
import { cpus } from "./cpus";
const ui = useLayout();
</script>
<template>
  <main class="guide" :class="{ light: ui.options.light }">
    <header class="flex items-center">
      <a href="/" class="brand flex items-center"
        ><img src="/mark.svg" width="26" height="26" alt="" />ZeroRing</a
      >
      <a href="/" class="ml-auto flex items-center gap-2 muted"
        ><ArrowLeft :size="16" />All CPUs</a
      >
    </header>
    <article>
      <h1>Assembly loops on four CPUs</h1>
      <p>
        How does a CPU know when to stop a loop? Add 3, 2 and 1 in each
        debugger. On x86-64 and ARM, a branch tests the zero flag. On RISC-V, it
        compares two registers.
      </p>
      <nav aria-label="Loop examples">
        <a
          v-for="cpu in cpus"
          :key="cpu.path"
          :href="'#' + cpu.path.slice(1)"
          >{{ cpu.name }}</a
        >
      </nav>
      <h2>Trace the sum</h2>
      <p>
        Open an example and press <kbd>F11</kbd> twice to set the sum to 0 and
        the counter to 3. The next instruction adds the counter to the sum. Step
        through the subtraction and branch, then check your registers against
        the table.
      </p>
      <table>
        <caption>
          Register values after each branch
        </caption>
        <thead>
          <tr>
            <th>Pass</th>
            <th>Sum</th>
            <th>Counter</th>
            <th>Branch</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>3</td>
            <td>2</td>
            <td>Jump to again</td>
          </tr>
          <tr>
            <td>2</td>
            <td>5</td>
            <td>1</td>
            <td>Jump to again</td>
          </tr>
          <tr>
            <td>3</td>
            <td>6</td>
            <td>0</td>
            <td>Finish</td>
          </tr>
        </tbody>
      </table>
      <p>
        To skip straight to the next pass, click line 4, press <kbd>F9</kbd> to
        set a breakpoint and use <kbd>F5</kbd> to continue. The label
        <code>again</code> names that instruction and takes no step of its own.
      </p>
      <section v-for="cpu in cpus" :id="cpu.path.slice(1)" :key="cpu.path">
        <h2>
          {{ cpu.name }} loop <span>{{ cpu.isa }} · {{ cpu.target }}</span>
        </h2>
        <p>{{ cpu.explanation }}</p>
        <pre><code>{{cpu.source}}</code></pre>
        <a class="open" :href="cpu.path + '#sum'"
          >Open in the {{ cpu.name }} debugger <ArrowRight :size="16"
        /></a>
        <p>{{ cpu.experiment }}</p>
      </section>
      <h2>Try another starting value</h2>
      <p>
        Change 3 on line 2 to 5 and run the program. The sum should be 15.
        Starting at zero is a different case. The loop subtracts before testing
        the counter, so it skips past zero and keeps running until the debugger
        reaches its execution limit. To handle zero, check the counter before
        entering the loop.
      </p>
      <a href="/">Back to the assembly playground</a>
    </article>
  </main>
</template>
<style scoped>
.guide {
  overflow: auto;
}
.guide header {
  height: 56px;
  padding-inline: 4vw;
}
article {
  display: block;
  flex: none;
  background: transparent;
  width: min(700px, 89%);
  margin: clamp(32px, 6vw, 80px) auto;
  line-height: 1.65;
  font-size: 16px;
}
article p {
  margin: 16px 0;
  color: color-mix(in srgb, var(--text) 87%, var(--base));
}
article a,
code,
kbd {
  color: var(--mint);
}
article a:hover {
  text-decoration: underline;
}
kbd,
code {
  font: 0.91em var(--code);
}
nav {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  font-weight: 550;
}
h1,
h2 {
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.15;
}
h1 {
  font-size: clamp(34px, 5vw, 48px);
}
h2 {
  font-size: 25px;
  margin-top: 42px;
}
h2 span {
  color: var(--muted);
  font: 13px var(--code);
  letter-spacing: 0;
  display: block;
  margin-top: 8px;
}
table {
  width: 100%;
  font-size: 14px;
  margin: 23px 0;
}
th,
td,
caption {
  text-align: left;
  padding: 8px 4px;
  border-bottom: 1px solid var(--edge);
}
caption {
  color: var(--muted);
  font-size: 13px;
}
section {
  scroll-margin-top: 26px;
}
pre {
  background: var(--editor);
  line-height: 1.55;
  padding: 16px;
  overflow: auto;
  border: 1px solid var(--edge);
  border-radius: 5px;
}
.open {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  font-weight: 520;
}
</style>
