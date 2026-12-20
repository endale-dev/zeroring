import { defineStore } from "pinia";
export const useLayout = defineStore("layout", () => {
  const panels = [
    "Terminal",
    "Memory",
    "Stack",
    "Disassembly",
    "Machine code",
    "Problems",
    "History",
  ];
  const defaults = {
    width: 30,
    height: 27,
    right: true,
    bottom: true,
    panel: "Terminal",
  };
  const options = reactive({
    ...defaults,
    light: false,
    font: 15,
    minimap: false,
    scrollback: 1000,
    speed: 1,
    activityBar: false,
    maxSteps: 100000,
    maxTime: 30000,
    format: "Hex",
  });
  function restore() {
    try {
      Object.assign(
        options,
        JSON.parse(localStorage.getItem("zr.options") || "{}"),
      );
    } catch {}
    if (![1, 5, 10, 50, 100].includes(options.speed)) options.speed = 1;
    if (!panels.includes(options.panel)) options.panel = "Terminal";
  }
  if (import.meta.client) {
    restore();
    onNuxtReady(restore);
  }
  watch(options, () => {
    try {
      localStorage.setItem("zr.options", JSON.stringify(options));
    } catch {}
  });
  const side = ref(""),
    upper = ref("Registers"),
    mobile = ref("Editor");
  const message = ref("");
  let timeout: ReturnType<typeof setTimeout>;
  function notify(text: string) {
    message.value = text;
    clearTimeout(timeout);
    timeout = setTimeout(() => (message.value = ""), 3500);
  }
  // Temporary views never overwrite the user's saved editing layout.
  const focus = ref(false),
    debugInspector = ref<boolean>(),
    requestedPanel = ref<string>();
  const showInspector = computed(
    () => !focus.value && (debugInspector.value ?? options.right),
  );
  const showOutput = computed(
    () => focus.value || !!requestedPanel.value || options.bottom,
  );
  const lower = computed(
    () => requestedPanel.value ?? (focus.value ? "Terminal" : options.panel),
  );
  const inspectAddress = ref<number>();
  function toggleFocus() {
    focus.value = !focus.value;
    side.value = "";
    if (mobile.value === "CPU") mobile.value = "Editor";
  }
  function toggleInspector() {
    if (debugInspector.value !== undefined)
      debugInspector.value = !showInspector.value;
    else options.right = !options.right;
  }
  function toggleOutput() {
    const visible = showOutput.value;
    requestedPanel.value = undefined;
    options.bottom = !visible;
  }
  function bottom(name: string) {
    requestedPanel.value = name;
    mobile.value = "Output";
  }
  function selectPanel(name: string) {
    requestedPanel.value = undefined;
    if (!focus.value) {
      options.panel = name;
      options.bottom = true;
    }
  }
  function resetLayout() {
    Object.assign(options, defaults);
    debugInspector.value = requestedPanel.value = undefined;
    upper.value = "Registers";
    focus.value = false;
  }
  function toggle(name: string) {
    if (focus.value) toggleFocus();
    side.value = side.value === name ? "" : name;
  }
  return {
    options,
    defaults,
    panels,
    side,
    lower,
    upper,
    mobile,
    message,
    notify,
    bottom,
    toggle,
    focus,
    toggleFocus,
    showInspector,
    showOutput,
    toggleInspector,
    toggleOutput,
    debugInspector,
    requestedPanel,
    selectPanel,
    resetLayout,
    inspectAddress,
  };
});
