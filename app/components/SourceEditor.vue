<script setup lang="ts">
import * as m from "monaco-editor/esm/vs/editor/editor.api.js";
import Worker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import "monaco-editor/esm/vs/editor/contrib/find/browser/findController.js";
import "monaco-editor/esm/vs/editor/contrib/hover/browser/hoverContribution.js";
import "monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestController.js";
import "monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching.js";
import "monaco-editor/esm/vs/editor/contrib/folding/browser/folding.js";
import { language } from "../target";
import { setup } from "../editor/language";
const machine = useMachine(),
  project = useProject(),
  ui = useLayout(),
  o = ui.options;
const host = ref<HTMLDivElement>();
const models = new Map<string, m.editor.ITextModel>();
let editor: m.editor.IStandaloneCodeEditor;
onMounted(() => {
  Object.assign(self, { MonacoEnvironment: { getWorker: () => new Worker() } });
  setup(m);
  editor = m.editor.create(host.value!, {
    model: null,
    automaticLayout: true,
    glyphMargin: true,
    lineNumbersMinChars: 3,
    fontFamily: "'JetBrains Mono Variable', monospace",
    scrollBeyondLastLine: false,
    padding: { top: 14 },
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    renderLineHighlight: "all",
    tabSize: 4,
    scrollbar: { verticalScrollbarSize: 9 },
    stickyScroll: { enabled: false },
  });
  watch(
    () => project.files.map((f) => f.id),
    (ids) => {
      for (const [id, model] of models)
        if (!ids.includes(id)) {
          model.dispose();
          models.delete(id);
        }
    },
    { flush: "post" },
  );
  function find(event: KeyboardEvent) {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key === "f" &&
      !editor.hasWidgetFocus()
    ) {
      event.preventDefault();
      ui.side = "";
      ui.mobile = "Editor";
      nextTick(() => {
        editor.focus();
        editor.trigger("keyboard", "actions.find", null);
      });
    }
  }
  window.addEventListener("keydown", find, true);
  onBeforeUnmount(() => window.removeEventListener("keydown", find, true));
  const breakpoints = editor.createDecorationsCollection();
  const steps = editor.createDecorationsCollection();
  watch(
    () => project.file.id,
    () => {
      const { id, source } = project.file;
      if (!models.has(id))
        models.set(id, m.editor.createModel(source, language));
      editor.setModel(models.get(id)!);
    },
    { immediate: true },
  );
  editor.onDidChangeModelContent(() => {
    project.file.source = editor.getValue();
    // Monaco tracks line decorations across edits. Keep the source breakpoint list aligned.
    const tracked = breakpoints
      .getRanges()
      .filter((_, idx) => idx < project.file.lines.length)
      .map((r) => r.startLineNumber);
    if (tracked.length === project.file.lines.length)
      project.file.lines = tracked;
  });
  editor.onDidChangeCursorPosition(({ position: p }) => {
    project.line = p.lineNumber;
    project.column = p.column;
    project.word =
      editor.getModel()?.getWordAtPosition(p)?.word.toLowerCase() || "";
  });
  editor.onMouseDown(({ target: t }) => {
    if (t.type === m.editor.MouseTargetType.GUTTER_GLYPH_MARGIN && t.position)
      project.toggle(t.position.lineNumber);
  });
  watchEffect(() => {
    editor.updateOptions({
      fontSize: o.font,
      lineHeight: Math.round(o.font * 1.4),
      minimap: { enabled: o.minimap },
    });
    m.editor.setTheme(o.light ? "zrLight" : "zrDark");
  });
  watchEffect(() => {
    breakpoints.set(
      project.file.lines.map((n) => ({
        range: new m.Range(n, 1, n, 1),
        options: { glyphMarginClassName: "breakpoint" },
      })),
    );
  });
  watchEffect(() => {
    // Loops and macros can place multiple executed addresses on a single line.
    // Give the next instruction priority so its arrow is always visible.
    const lines = new Map<number, string>();
    for (const address of machine.recent) {
      const line = machine.instructions.get(address)?.line;
      if (line) lines.set(line, "recent");
    }
    const last = machine.tracing ? machine.snap?.last?.line : undefined,
      next = machine.tracing ? project.current : undefined;
    if (last) lines.set(last, "last");
    if (next) lines.set(next, "next");
    steps.set(
      Array.from(lines, ([line, kind]) => ({
        range: new m.Range(line, 1, line, 1),
        options: {
          isWholeLine: true,
          className: "zr-" + kind,
          linesDecorationsClassName: "zr-mark-" + kind,
        },
      })),
    );
    if (next) editor.revealLineInCenterIfOutsideViewport(next);
  });
  watchEffect(() => {
    const model = models.get(project.file.id)!;
    m.editor.setModelMarkers(
      model,
      language,
      project.problems
        .filter((p) => p.line)
        .map((p) => ({
          severity: p.message.includes("warning:")
            ? m.MarkerSeverity.Warning
            : m.MarkerSeverity.Error,
          message: p.message,
          startLineNumber: p.line!,
          endLineNumber: p.line!,
          startColumn: 1,
          endColumn: 200,
        })),
    );
  });
  watch(
    () => project.jump,
    (t) => {
      if (t) {
        editor.setPosition({ lineNumber: t.line, column: 1 });
        editor.revealLineInCenter(t.line);
        editor.focus();
      }
    },
  );
  document.fonts.ready.then(() => m.editor.remeasureFonts());
});
onBeforeUnmount(() => {
  editor?.dispose();
  models.forEach((model) => model.dispose());
});
</script>
<template><div ref="host" class="flex-1 min-h-0 overflow-hidden" /></template>
<style>
.breakpoint:before {
  content: "";
  display: block;
  width: 11px;
  height: 11px;
  background: var(--red);
  border-radius: 50%;
  margin: auto;
}
.zr-next,
.disasm .here {
  background: color-mix(in srgb, var(--mint) 14%, transparent);
  box-shadow: inset 3px 0 var(--mint);
}
.zr-last,
.disasm .just-ran {
  background: color-mix(in srgb, var(--amber) 12%, transparent);
  box-shadow: inset 3px 0 var(--amber);
}
.zr-recent,
.disasm .recent {
  background: color-mix(in srgb, var(--blue) 6%, transparent);
  box-shadow: inset 2px 0 color-mix(in srgb, var(--blue) 60%, transparent);
}
.zr-mark-next:after {
  content: "▶";
  color: var(--mint);
  font-size: 11px;
}
.zr-mark-last:after {
  content: "✓";
  color: var(--amber);
  font-size: 12px;
}
.zr-mark-recent:after {
  content: "·";
  color: var(--blue);
}
</style>
