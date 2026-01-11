<template>
  <NavBar :links="navLinks">
    <template #nav-button="{ label }">
      <span v-if="label === 'Boutique'"><b>{{ label }}</b></span>
      <span v-else-if="label === 'Banque'">🏦</span>
      <span v-else>{{ label }}</span>
    </template>
  </NavBar>
  <h1>Welcome to DrMad app</h1>
  <router-view></router-view>
</template>

<script setup>
/* ***************************
  IMPORTS
 *************************** */
import NavBar from "@/components/NavBar.vue";
import { onMounted } from "vue";
import { useShopStore } from "@/stores/shop.js";

/* ***************************
  STATE
 *************************** */
const shopStore = useShopStore()

// Navigation principale: Boutique et Banque
const navLinks = [
  { label: 'Boutique', to: '/shop' },
  { label: 'Banque', to: '/bank' }
]

/* ***************************
  HOOKS
 *************************** */
onMounted(() => {
  shopStore.getAllViruses()
})
</script>

<style scoped></style>
