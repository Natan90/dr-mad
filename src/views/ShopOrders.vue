<template>
  <div class="orders-container">
    <h2>Mes commandes</h2>

    <div v-if="!shopStore.shopUser" class="error-message">
      Vous devez être connecté pour voir vos commandes.
    </div>

    <div v-else-if="shopStore.shopUser.orders && shopStore.shopUser.orders.length > 0">
      <div v-for="(order, index) in shopStore.shopUser.orders" :key="index" class="order-card">
        <div class="order-header">
          <strong>Commande #{{ index + 1 }}</strong>
          <span class="order-uuid">UUID: {{ order.uuid }}</span>
        </div>
        
        <div class="order-details">
          <p><strong>Date:</strong> {{ formatDate(order.date) }}</p>
          <p><strong>Montant total:</strong> {{ order.total }} €</p>
          <p>
            <strong>Statut:</strong> 
            <span :class="'status-' + order.status">{{ getStatusLabel(order.status) }}</span>
          </p>
        </div>

        <div class="order-items">
          <strong>Articles:</strong>
          <ul>
            <li v-for="(orderItem, itemIndex) in order.items" :key="itemIndex">
              {{ orderItem.item.name }} x {{ orderItem.amount }} - {{ orderItem.item.price }} €/unité
            </li>
          </ul>
        </div>

        <div v-if="order.status === 'waiting_payment'" class="order-actions">
          <button @click="goToPay(order.uuid)" class="btn-pay">Payer</button>
          <button @click="cancelOrder(order.uuid)" class="btn-cancel">Annuler</button>
        </div>
      </div>
    </div>

    <div v-else class="no-orders">
      <p>Vous n'avez pas encore de commandes.</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useShopStore } from '@/stores/shop.js'

const router = useRouter()
const shopStore = useShopStore()

onMounted(async () => {
  if (shopStore.shopUser) {
    await shopStore.fetchOrders()
  }
})

function formatDate(date) {
  if (!date) return 'N/A'
  if (date.$date) {
    return new Date(date.$date).toLocaleDateString('fr-FR')
  }
  return new Date(date).toLocaleDateString('fr-FR')
}

function getStatusLabel(status) {
  const labels = {
    'waiting_payment': 'En attente de paiement',
    'finalized': 'Finalisée',
    'cancelled': 'Annulée'
  }
  return labels[status] || status
}

function goToPay(uuid) {
  router.push('/shop/pay/' + uuid)
}

async function cancelOrder(uuid) {
  if (confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
    await shopStore.cancelOrder(uuid)
  }
}
</script>

<style scoped>
.orders-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.order-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  background-color: #f9f9f9;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #ddd;
  padding-bottom: 10px;
  margin-bottom: 10px;
}

.order-uuid {
  font-size: 12px;
  color: #666;
}

.order-details p {
  margin: 5px 0;
}

.order-items {
  margin: 10px 0;
}

.order-items ul {
  margin: 5px 0;
  padding-left: 20px;
}

.order-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  padding-top: 10px;
  border-top: 1px solid #ddd;
}

.btn-pay {
  background-color: #4CAF50;
  color: white;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-pay:hover {
  background-color: #45a049;
}

.btn-cancel {
  background-color: #f44336;
  color: white;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-cancel:hover {
  background-color: #da190b;
}

.status-waiting_payment {
  color: orange;
  font-weight: bold;
}

.status-finalized {
  color: green;
  font-weight: bold;
}

.status-cancelled {
  color: red;
  font-weight: bold;
}

.error-message {
  color: red;
  padding: 20px;
  text-align: center;
}

.no-orders {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>
