<script setup lang="ts">
import * as m from "monaco-editor/esm/vs/editor/editor.api.js";
import Worker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import "monaco-editor/esm/vs/editor/contrib/find/browser/findController.js";
import "monaco-editor/esm/vs/editor/contrib/hover/browser/hoverContribution.js";
import "monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestController.js";
import "monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching.js";
import "monaco-editor/esm/vs/editor/contrib/folding/browser/folding.js";
import { setup } from "../editor/language";
const project = useProject(),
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
  const decorations = editor.createDecorationsCollection();
  watch(
    () => project.file.id,
    () => {
      const { id, source } = project.file;
      if (!models.has(id)) models.set(id, m.editor.createModel(source, "nasm"));
      editor.setModel(models.get(id)!);
    },
    { immediate: true },
  );
  editor.onDidChangeModelContent(() => {
    project.file.source = editor.getValue();
    // Monaco tracks line decorations across edits. Keep the source breakpoint list aligned.
    const tracked = decorations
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
    const line = project.current,
      range = (n: number) => new m.Range(n, 1, n, 1);
    decorations.set([
      ...project.file.lines.map((n) => ({
        range: range(n),
        options: { glyphMarginClassName: "breakpoint" },
      })),
      ...(line
        ? [
            {
              range: range(line),
              options: {
                isWholeLine: true,
                className: "zr-ip",
                linesDecorationsClassName: "current-arrow",
              },
            },
          ]
        : []),
    ]);
    if (line) editor.revealLineInCenterIfOutsideViewport(line);
    m.editor.setModelMarkers(
      editor.getModel()!,
      "nasm",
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
.zr-ip {
  background: color-mix(in srgb, var(--mint) 10%, transparent);
  border-left: 2px solid var(--mint);
}
.current-arrow:after {
  content: "▸";
  color: var(--mint);
}
</style>
