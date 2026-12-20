<script setup lang="ts">
defineProps<{ cpu: string }>();
</script>
<template>
  <svg
    class="chip"
    viewBox="0 0 52 52"
    width="48"
    height="48"
    fill="none"
    aria-hidden="true"
    :data-cpu="cpu"
  >
    <!-- Leads on the four edges of a square package. -->
    <g
      v-for="angle in [0, 90, 180, 270]"
      :key="angle"
      :transform="'rotate(' + angle + ' 26 26)'"
    >
      <path
        d="M14 8V1m4 7V1m4 7V1m4 7V1m4 7V1m4 7V1m4 7V1"
        stroke="#899598"
        stroke-width="2.3"
      />
      <path
        d="M14 4V2m4 2V2m4 2V2m4 2V2m4 2V2m4 2V2m4 2V2"
        stroke="#ced7d7"
        stroke-width="2.3"
      />
    </g>
    <path
      d="M11 6H43Q46 6 46 9V43Q46 46 43 46H9Q6 46 6 43V11Z"
      fill="#262d30"
      stroke="#687275"
    />
    <path d="M7 42V11L11 7H42" stroke="#98a6a6" stroke-opacity=".46" />
    <path d="M8 44H44V8" stroke="#14191c" stroke-width="2" />
    <circle cx="11.5" cy="11.5" r="1.25" fill="currentColor" />
    <rect
      x="13.5"
      y="13.5"
      width="25"
      height="25"
      rx="1.5"
      fill="#13191b"
      stroke="currentColor"
      stroke-opacity=".58"
    />
    <!-- Stylized die layouts distinguish the four targets even without color. -->
    <g fill="currentColor">
      <g v-if="cpu === 'x86-64'">
        <path d="M16 16h9v8h-9zM27 16h9v8h-9zM16 26h9v7h-9zM27 26h9v7h-9z" />
        <path d="M16 35h20v1H16z" opacity=".6" />
      </g>
      <g v-else-if="cpu === 'RISC-V'">
        <path d="M16 16h12v12H16zM30 16h6v5h-6zM30 23h6v5h-6z" />
        <path d="M16 30h20v2H16zm0 4h20v2H16z" opacity=".65" />
      </g>
      <g v-else-if="cpu === 'ARM32'">
        <path d="M16 16h8v20h-8zM26 16h10v9H26z" />
        <path d="M26 27h10v9H26z" opacity=".6" />
      </g>
      <g v-else>
        <path d="M16 16h12v9H16zM16 27h12v9H16z" />
        <path
          d="M30 16h6v4h-6zm0 5.3h6v4h-6zm0 5.4h6v4h-6zm0 5.3h6v4h-6z"
          opacity=".74"
        />
      </g>
    </g>
  </svg>
</template>
<style scoped>
.chip {
  color: #89dbba;
}
.chip[data-cpu="RISC-V"] {
  color: #eec079;
}
.chip[data-cpu="ARM32"] {
  color: #87c1ec;
}
.chip[data-cpu="ARM64"] {
  color: #c1abf1;
}
</style>
