export function useShortcuts() {
  const ui = useLayout(),
    p = useProject(),
    m = useMachine();
  function key(event: KeyboardEvent) {
    const ctrl = event.ctrlKey || event.metaKey;
    const action: Record<string, () => void> = {
      "ctrl+s": () => p.save(true),
      "ctrl+Enter": () => m.assemble("run"),
      F5: () => (event.shiftKey ? m.stop() : m.execute("run")),
      F9: () => p.toggle(p.line),
      F10: () => m.execute("over"),
      F11: () => m.execute("step"),
      "ctrl+,": () => ui.toggle("Settings"),
    };
    const run = action[(ctrl ? "ctrl+" : "") + event.key];
    if (run) {
      event.preventDefault();
      event.stopPropagation();
      run();
    }
  }
  onMounted(() => window.addEventListener("keydown", key, true));
  onBeforeUnmount(() => window.removeEventListener("keydown", key, true));
}
