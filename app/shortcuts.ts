export function useShortcuts() {
  const ui = useLayout(),
    p = useProject(),
    m = useMachine();
  function key(event: KeyboardEvent) {
    const ctrl = event.ctrlKey || event.metaKey;
    const action: Record<string, () => void> = {
      "ctrl+s": () => p.save(true),
      "ctrl+Enter": () =>
        event.shiftKey ? ui.toggleFocus() : m.assemble("run"),
      F4: () => m.execute({ line: p.line }),
      F5: () => (event.shiftKey ? m.stop() : m.toggleRun()),
      F9: () => p.toggle(p.line),
      F10: () => m.execute("over"),
      F11: () => m.execute("step"),
      "ctrl+,": () => ui.toggle("Settings"),
    };
    const run = action[(ctrl ? "ctrl+" : "") + event.key];
    if (run) {
      event.preventDefault();
      event.stopPropagation();
      if (event.key !== "F5" || !event.repeat) run();
    }
  }
  onMounted(() => window.addEventListener("keydown", key, true));
  onBeforeUnmount(() => window.removeEventListener("keydown", key, true));
}
