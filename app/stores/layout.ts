import { defineStore } from "pinia";
export const useLayout = defineStore("layout", () => {
  const options = reactive({
    width: 32,
    height: 29,
    light: false,
    font: 15,
    minimap: false,
    scrollback: 1000,
    speed: 1,
    activityBar: false,
    maxSteps: 100000,
    maxTime: 30000,
    right: true,
    bottom: true,
    format: "Hex",
  });
  try {
    Object.assign(
      options,
      JSON.parse(localStorage.getItem("zr.options") || "{}"),
    );
  } catch {}
  if (![1, 5, 10, 50, 100].includes(options.speed)) options.speed = 1;
  watch(options, () => {
    try {
      localStorage.setItem("zr.options", JSON.stringify(options));
    } catch {}
  });
  const side = ref(""),
    lower = ref("Terminal"),
    upper = ref("Registers"),
    mobile = ref("Editor");
  const message = ref("");
  let timeout: ReturnType<typeof setTimeout>;
  function notify(text: string) {
    message.value = text;
    clearTimeout(timeout);
    timeout = setTimeout(() => (message.value = ""), 3500);
  }
  function bottom(name: string) {
    lower.value = name;
    options.bottom = true;
    mobile.value = "Output";
  }
  function toggle(name: string) {
    side.value = side.value === name ? "" : name;
  }
  return {
    options,
    side,
    lower,
    upper,
    mobile,
    message,
    notify,
    bottom,
    toggle,
  };
});
