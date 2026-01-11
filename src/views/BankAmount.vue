<template>
  <div class="bank-amount">
    <h2>Solde du compte</h2>
    
    <div v-if="bankStore.currentAccount" class="amount-display">
      <p>Numéro de compte : {{ bankStore.currentAccount.number }}</p>
      <p>Solde disponible :</p>
      <slot name="account-amount" :amount="bankStore.currentAccount.amount">
        {{ bankStore.currentAccount.amount }} €
      </slot>
    </div>
    <div v-else class="no-account">
      <p>Aucun compte connecté. Veuillez vous connecter.</p>
    </div>
  </div>
</template>

<script setup>
import { useBankStore } from '@/stores/bank.js'

const bankStore = useBankStore()
</script>

<style scoped>
.bank-amount {
  padding: 20px;
}

.amount-display {
  background-color: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
}

.amount-display p {
  margin: 10px 0;
}

.no-account {
  color: #666;
  font-style: italic;
}
</style>
