<template>
  <div>
    <div v-if="!shopStore.shopUser" class="warning">
      Connectez-vous pour voir votre panier.
    </div>

    <div v-else>
      <div v-if="basketItems.length === 0" class="empty-basket">
        <p>Votre panier est vide.</p>
      </div>

      <div v-else>
        <CheckedList 
          :data="basketItems"
          :fields="['name', 'amountText', 'priceText']"
          :item-check="false"
          :checked="[]"
          :item-button="{show: true, text:'Supprimer'}"
          :list-button="{show: true, text:'Vider le panier'}"
          :item-amount="false"
          @item-button-clicked="removeFromBasket($event)"
          @list-button-clicked="clearBasket()"
        >
        </CheckedList>

        <div class="basket-summary">
          <hr>
          <p><strong>Total: {{ totalPrice }} €</strong></p>
          <p v-if="totalDiscount > 0" class="discount-info">
            (Économies: {{ totalDiscount }} €)
          </p>
        </div>

        <button @click="createOrder" class="buy-button">Acheter</button>
      </div>
    </div>

    <!-- Dialog pour afficher l'UUID de la commande -->
    <div v-if="showOrderDialog" class="dialog-overlay">
      <div class="dialog">
        <h3>Commande créée avec succès!</h3>
        <p>UUID de votre commande:</p>
        <p class="uuid">{{ orderUuid }}</p>
        <button @click="closeDialogAndNavigate">OK</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import CheckedList from '@/components/CheckedList.vue'
import { useShopStore } from '@/stores/shop.js'
import ShopService from '@/services/shop.service.js'

const router = useRouter()
const shopStore = useShopStore()

const showOrderDialog = ref(false)
const orderUuid = ref('')

onMounted(async () => {
  if (shopStore.shopUser) {
    await shopStore.fetchBasket()
  }
})

// Construire les items du panier avec les infos des virus
const basketItems = computed(() => {
  if (!shopStore.basket || !shopStore.basket.items) return []
  
  return shopStore.basket.items.map(basketItem => {
    const virus = shopStore.viruses.find(v => v._id === basketItem.item)
    if (!virus) return null
    
    const itemTotal = calculateItemPrice(virus, basketItem.amount)
    
    return {
      _id: basketItem.item,
      name: virus.name,
      amount: basketItem.amount,
      amountText: `x${basketItem.amount}`,
      price: virus.price,
      priceText: `${itemTotal} €`,
      promotion: virus.promotion
    }
  }).filter(item => item !== null)
})

function calculateItemPrice(virus, amount) {
  let basePrice = virus.price * amount
  
  if (virus.promotion && virus.promotion.length > 0) {
    const applicablePromos = virus.promotion
      .filter(p => amount >= p.amount)
      .sort((a, b) => b.discount - a.discount)
    
    if (applicablePromos.length > 0) {
      const discount = applicablePromos[0].discount
      return Math.round(basePrice * (100 - discount) / 100)
    }
  }
  
  return basePrice
}

const totalPrice = computed(() => {
  return basketItems.value.reduce((total, item) => {
    const virus = shopStore.viruses.find(v => v._id === item._id)
    if (virus) {
      return total + calculateItemPrice(virus, item.amount)
    }
    return total
  }, 0)
})

const totalDiscount = computed(() => {
  let basePriceTotal = basketItems.value.reduce((total, item) => {
    return total + (item.price * item.amount)
  }, 0)
  return basePriceTotal - totalPrice.value
})

async function removeFromBasket(data) {
  const index = typeof data === 'object' ? data.index : data
  const item = basketItems.value[index]
  if (item) {
    await shopStore.removeFromBasket(item._id)
  }
}

async function clearBasket() {
  if (confirm('Êtes-vous sûr de vouloir vider votre panier ?')) {
    await shopStore.clearBasket()
  }
}

async function createOrder() {
  if (!shopStore.shopUser || basketItems.value.length === 0) return

  const response = await ShopService.orderBasket(shopStore.shopUser._id, shopStore.basket)
  
  if (response.error === 0 && response.data.uuid) {
    orderUuid.value = response.data.uuid
    showOrderDialog.value = true
    await shopStore.clearBasket()
  } else {
    alert('Erreur lors de la création de la commande: ' + response.data)
  }
}

function closeDialogAndNavigate() {
  showOrderDialog.value = false
  router.push('/shop/pay/' + orderUuid.value)
}
</script>

<style scoped>
.warning {
  color: orange;
  text-align: center;
  padding: 20px;
}

.empty-basket {
  text-align: center;
  padding: 20px;
  color: #666;
}

.basket-summary {
  margin-top: 15px;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.discount-info {
  color: green;
  font-style: italic;
}

.buy-button {
  width: 100%;
  background-color: #4CAF50;
  color: white;
  padding: 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  margin-top: 15px;
}

.buy-button:hover {
  background-color: #45a049;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.dialog {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  text-align: center;
  max-width: 400px;
}

.dialog .uuid {
  font-family: monospace;
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  word-break: break-all;
}

.dialog button {
  margin-top: 20px;
  padding: 10px 30px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
