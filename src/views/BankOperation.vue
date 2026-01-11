<template>
  <div class="bank-operation">
    <slot name="title">
      <h2>Débit / Virement</h2>
    </slot>
    
    <div v-if="!bankStore.currentAccount" class="no-account">
      <p>Aucun compte connecté. Veuillez vous connecter.</p>
    </div>
    
    <div v-else class="operation-form">
      <div class="form-group">
        <label for="amount">Montant :</label>
        <input 
          type="number" 
          id="amount" 
          v-model.number="amount"
          placeholder="Entrez le montant"
          min="0"
        >
      </div>
      
      <div class="form-group checkbox-group">
        <input type="checkbox" id="hasDestination" v-model="hasDestination">
        <label for="hasDestination">Destinataire</label>
      </div>
      
      <div v-if="hasDestination" class="form-group">
        <label for="destNumber">Numéro de compte destinataire :</label>
        <input 
          type="text" 
          id="destNumber" 
          v-model="destNumber"
          placeholder="Ex: FRSHOP4578901234567890-0000999"
        >
      </div>
      
      <button @click="validateOperation" :disabled="!isFormValid">Valider</button>
      
      <div v-if="successMessage" class="success-message">
        {{ successMessage }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useBankStore } from '@/stores/bank.js'

const bankStore = useBankStore()

const amount = ref(0)
const hasDestination = ref(false)
const destNumber = ref('')
const successMessage = ref('')

const isFormValid = computed(() => {
  if (amount.value <= 0) return false
  if (hasDestination.value && !destNumber.value) return false
  return true
})

async function validateOperation() {
  successMessage.value = ''
  
  let result
  
  if (hasDestination.value) {
    result = await bankStore.createPayment(amount.value, destNumber.value)
  } else {
    result = await bankStore.createWithdraw(amount.value)
  }
  
  if (result.success) {
    successMessage.value = `L'opération est validée avec le n° : ${result.uuid}. Vous pouvez la retrouver dans l'historique.`
    
    amount.value = 0
    hasDestination.value = false
    destNumber.value = ''
    
    setTimeout(() => {
      successMessage.value = ''
    }, 5000)
  } else {
    alert('Erreur : ' + result.message)
  }
}
</script>

<style scoped>
.bank-operation {
  padding: 20px;
  max-width: 500px;
}

.no-account {
  color: #666;
  font-style: italic;
}

.operation-form {
  background-color: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input[type="number"],
.form-group input[type="text"] {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.checkbox-group label {
  display: inline;
  margin-bottom: 0;
}

.checkbox-group input[type="checkbox"] {
  width: auto;
}

button {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

button:hover:not(:disabled) {
  background-color: #45a049;
}

.success-message {
  margin-top: 15px;
  color: green;
  padding: 10px;
  background-color: #e6ffe6;
  border-radius: 4px;
}
</style>
