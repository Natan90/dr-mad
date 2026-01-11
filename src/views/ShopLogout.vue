<template>
  <div class="logout-container">
    <h2>Déconnexion en cours...</h2>
    <p>Vous allez être redirigé vers la page d'accueil de la boutique.</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useShopStore } from '@/stores/shop.js'

const router = useRouter()
const shopStore = useShopStore()

onMounted(() => {
  shopStore.shopLogout()
  
  setTimeout(() => {
    router.push('/shop/home')
  }, 1000)
})
</script>

<style scoped>
.logout-container {
  text-align: center;
  padding: 20px;
}
</style>
