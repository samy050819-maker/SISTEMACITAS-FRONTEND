<template>
  <tr v-for="row in rows" :key="row" class="animate-pulse">
    <td v-for="col in cols" :key="col" class="px-5 py-4">
      <div
        class="h-3.5 rounded-md bg-slate-200/80"
        :class="col === 1 ? 'w-14' : col === cols ? 'w-20 ml-auto' : 'w-full max-w-[140px]'"
      ></div>
    </td>
  </tr>
</template>

<script setup>
defineProps({
  rows: { type: Number, default: 5 },
  cols: { type: Number, default: 6 }
})
</script>
