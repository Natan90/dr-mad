<template>
  <div class="vertical-menu">
    <div v-for="(item, index) in items" :key="index" class="menu-item">
      <div v-if="item.type === 'title'" class="menu-title">
        <slot name="menu-title" :label="item.label">{{ item.label }}</slot>
      </div>
      <span 
        v-else-if="item.type === 'link'" 
        class="menu-link"
        :class="{ disabled: !enabled }"
        @click="enabled && goTo(item.to)"
      >
        <slot name="menu-link" :label="item.label">
          <button :disabled="!enabled">{{ item.label }}</button>
        </slot>
      </span>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

/* ***************************
  PROPS
 *************************** */
defineProps({
  items: {
    type: Array,
    required: true
  },
  enabled: {
    type: Boolean,
    default: true
  }
})

/* ***************************
  ROUTER
 *************************** */
const router = useRouter()

/* ***************************
  FUNCTIONS
 *************************** */
function goTo(dest) {
  if (dest) {
    router.push(dest)
  }
}
</script>

<style scoped>
.vertical-menu {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px;
  min-width: 150px;
}

.menu-item {
  margin-bottom: 5px;
}

.menu-title {
  font-weight: bold;
  padding: 5px 0;
  border-bottom: 1px solid #ccc;
  margin-bottom: 5px;
}

.menu-link {
  cursor: pointer;
}

.menu-link.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.menu-link button {
  width: 100%;
  padding: 8px 12px;
  text-align: left;
  cursor: pointer;
}

.menu-link.disabled button {
  cursor: not-allowed;
}
</style>
