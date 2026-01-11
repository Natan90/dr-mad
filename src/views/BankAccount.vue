<template>
  <div class="bank-account">
    <h2>Connexion au compte</h2>
    
    <div class="form-group">
      <label for="accountNumber">Numéro de compte :</label>
      <input 
        type="text" 
        id="accountNumber" 
        v-model="accountNumber"
        placeholder="Ex: FRDRMAD578901234567890-0000666"
        @keyup.enter="validateAccount"
      >
    </div>
    
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
    
    <button @click="validateAccount" :disabled="!isAccountNumberValid">Valider</button>
    
    <p class="hint">
      Format attendu: 22 caractères alphanumériques + tiret + 7 chiffres<br>
      Exemple: FRDRMAD578901234567890-0000666
    </p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBankStore } from '@/stores/bank.js'

const router = useRouter()
const bankStore = useBankStore()

const accountNumber = ref('')
const errorMessage = ref('')

const isAccountNumberValid = computed(() => {
  const rexp = RegExp('^[A-Za-z0-9]{22}-[0-9]{7}$', 'g')
  return rexp.test(accountNumber.value)
})

async function validateAccount() {
  errorMessage.value = ''
  
  if (!isAccountNumberValid.value) {
    errorMessage.value = 'Format du numéro de compte invalide'
    return
  }
  
  const result = await bankStore.fetchAccount(accountNumber.value)
  
  if (result.success) {
    router.push('/bank/amount')
  } else {
    errorMessage.value = result.message || 'Numéro de compte invalide'
  }
}
</script>

<style scoped>
.bank-account {
  max-width: 500px;
  padding: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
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

.error-message {
  color: red;
  margin-bottom: 10px;
  padding: 10px;
  background-color: #ffe6e6;
  border-radius: 4px;
}

.hint {
  margin-top: 15px;
  color: #666;
  font-size: 12px;
}
</style>
