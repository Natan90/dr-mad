<template>
  <div class="pay-container">
    <h2>Payer une commande</h2>
    
    <div class="form-group">
      <label for="orderUuid">UUID de la commande :</label>
      <input 
        type="text" 
        id="orderUuid" 
        v-model="orderUuidInput"
        placeholder="Entrez l'UUID de la commande"
      >
    </div>

    <div class="form-group">
      <label for="transactionUuid">UUID de la transaction bancaire :</label>
      <input 
        type="text" 
        id="transactionUuid" 
        v-model="transactionUuidInput"
        placeholder="Entrez l'UUID de la transaction bancaire"
      >
    </div>

    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>

    <div v-if="successMessage" class="success-message">
      {{ successMessage }}
    </div>

    <button @click="payOrder" class="pay-button">Payer</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useShopStore } from '@/stores/shop.js'
import ShopService from '@/services/shop.service.js'

const props = defineProps({
  orderUuid: {
    type: String,
    default: ''
  }
})

const router = useRouter()
const shopStore = useShopStore()

const orderUuidInput = ref('')
const transactionUuidInput = ref('')
const errorMessage = ref('')
const successMessage = ref('')

onMounted(() => {
  if (props.orderUuid) {
    orderUuidInput.value = props.orderUuid
  }
})

async function payOrder() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!orderUuidInput.value) {
    errorMessage.value = 'Veuillez entrer un UUID de commande'
    return
  }

  if (!transactionUuidInput.value) {
    errorMessage.value = 'Veuillez entrer un UUID de transaction bancaire'
    return
  }

  if (!shopStore.shopUser) {
    errorMessage.value = 'Vous devez être connecté pour payer une commande'
    return
  }

  const getResponse = await ShopService.getOrder(shopStore.shopUser._id, orderUuidInput.value)
  
  if (getResponse.error !== 0) {
    errorMessage.value = getResponse.data
    return
  }

  const order = getResponse.data
  if (order.status !== 'waiting_payment') {
    errorMessage.value = 'Cette commande ne peut pas être payée (statut: ' + order.status + ')'
    return
  }

  const payResponse = await ShopService.payOrder(
    shopStore.shopUser._id, 
    orderUuidInput.value,
    transactionUuidInput.value
  )
  
  if (payResponse.error === 0) {
    successMessage.value = 'Commande payée avec succès!'
    setTimeout(() => {
      router.push('/shop/orders')
    }, 1500)
  } else {
    errorMessage.value = payResponse.data
  }
}
</script>

<style scoped>
.pay-container {
  max-width: 500px;
  margin: 0 auto;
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

.pay-button {
  background-color: #4CAF50;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.pay-button:hover {
  background-color: #45a049;
}

.error-message {
  color: red;
  margin-bottom: 10px;
  padding: 10px;
  background-color: #ffe6e6;
  border-radius: 4px;
}

.success-message {
  color: green;
  margin-bottom: 10px;
  padding: 10px;
  background-color: #e6ffe6;
  border-radius: 4px;
}
</style>
