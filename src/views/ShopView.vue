<template>
  <div>
    <h1>Boutique</h1>
    
    <NavBar :links="navLinks"></NavBar>
    
    <router-view name="shopmain"></router-view>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { useShopStore } from '@/stores/shop.js'

const shopStore = useShopStore()

const navLinks = computed(() => {
  const links = []
  
  if (shopStore.shopUser) {
    links.push({ label: 'Logout', to: '/shop/logout' })
    links.push({ label: 'Acheter', to: '/shop/buy' })
    links.push({ label: 'Payer', to: '/shop/pay/' })
    links.push({ label: 'Mes commandes', to: '/shop/orders' })
  } else {
    links.push({ label: 'Login', to: '/shop/login' })
  }
  
  return links
})
</script>
