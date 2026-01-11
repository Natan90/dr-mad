<template>
  <div class="bank-view">
    <NavBar :links="navLinks"></NavBar>
    
    <div class="bank-content">
      <div class="bank-menu">
        <VerticalMenu :items="menuItems" :enabled="isAccountLogged">
          <template #menu-title="{ label }">
            <b><u>{{ label }}</u></b>
          </template>
        </VerticalMenu>
      </div>
      
      <div class="bank-main">
        <router-view name="bankmain" v-slot="{ Component }">
          <component :is="Component">
            <template #account-amount="{ amount }">
              <input 
                type="text" 
                :value="amount + ' €'" 
                readonly 
                :class="amount >= 0 ? 'positive' : 'negative'"
              />
            </template>
          </component>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import NavBar from '@/components/NavBar.vue'
import VerticalMenu from '@/components/VerticalMenu.vue'
import { useBankStore } from '@/stores/bank.js'

const bankStore = useBankStore()

const isAccountLogged = computed(() => {
  return bankStore.currentAccount !== null
})

const navLinks = computed(() => {
  if (isAccountLogged.value) {
    return [{ label: 'Déconnexion', to: '/bank/logout' }]
  } else {
    return [{ label: 'Mon compte', to: '/bank/account' }]
  }
})

const menuItems = [
  { type: 'title', label: 'Opérations' },
  { type: 'link', label: 'Solde', to: '/bank/amount' },
  { type: 'link', label: 'Débit/Virement', to: '/bank/operation' },
  { type: 'title', label: 'États' },
  { type: 'link', label: 'Historique', to: '/bank/history' }
]
</script>

<style scoped>
.bank-view {
  padding: 10px;
}

.bank-content {
  display: flex;
  margin-top: 20px;
}

.bank-menu {
  flex: 0 0 200px;
  border-right: 1px solid #ccc;
}

.bank-main {
  flex: 1;
  padding: 0 20px;
}

.positive {
  color: green;
  font-weight: bold;
  padding: 5px 10px;
  border: 1px solid green;
  background-color: #e6ffe6;
}

.negative {
  color: red;
  font-weight: bold;
  padding: 5px 10px;
  border: 1px solid red;
  background-color: #ffe6e6;
}
</style>
