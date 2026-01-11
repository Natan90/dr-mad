<template>
  <div class="bank-logout">
    <h2>Déconnexion du compte</h2>
    <p>Vous allez être redirigé vers l'accueil de la banque...</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBankStore } from '@/stores/bank.js'

const router = useRouter()
const bankStore = useBankStore()

onMounted(() => {
  setTimeout(() => {
    bankStore.clearAccount()
    router.push('/bank/home')
  }, 1000)
})
</script>

<style scoped>
.bank-logout {
  text-align: center;
  padding: 20px;
}
</style>
