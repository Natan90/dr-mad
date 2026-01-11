<template>
  <div>
    <table>
      <tbody>
      <tr>
        <td v-for="(link, index) in links" :key="index" :style="{paddingRight: '10px'}">
          <button
              @click="goTo(link.to)"
              class="nav-button"
          >
            <slot name="nav-button" :label="link.label">{{ link.label }}</slot>
          </button>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

defineProps({
  links: {
    type: Array,
    required: true
  }
})

const router = useRouter()

function goTo(dest) {
  if (dest) {
    router.push(dest)
  }
}
</script>

<style scoped>
.nav-button {
  padding: 10px;
  cursor: pointer;
}
</style>