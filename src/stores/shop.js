import { ref } from 'vue'
import { defineStore } from 'pinia'

import ShopService from '@/services/shop.service'

export const useShopStore = defineStore('shop', () => {

  const viruses = ref([])
  const shopUser = ref(null)
  const basket = ref({ items: [] })

  async function shopLogin(data) {
    let response = await ShopService.shopLogin(data)
    if (response.error === 0) {
      shopUser.value = response.data
      await fetchBasket()
      return { success: true }
    }
    else {
      return { success: false, message: response.data }
    }
  }

  function shopLogout() {
    shopUser.value = null
    basket.value = { items: [] }
  }

  async function getAllViruses() {
    let response = await ShopService.getAllViruses()
    if (response.error === 0) {
      viruses.value = response.data
    }
  }

  async function fetchBasket() {
    if (!shopUser.value) return
    let response = await ShopService.getBasket(shopUser.value._id)
    if (response.error === 0) {
      basket.value = response.data
    } else {
      basket.value = { items: [] }
    }
  }

  async function addToBasket(itemId, amount) {
    if (!shopUser.value) return
    let existingItem = basket.value.items.find(i => i.item === itemId)
    if (existingItem) {
      existingItem.amount += amount
    } else {
      basket.value.items.push({ item: itemId, amount: amount })
    }
    await ShopService.updateBasket(shopUser.value._id, basket.value)
  }

  async function removeFromBasket(itemId) {
    if (!shopUser.value) return
    basket.value.items = basket.value.items.filter(i => i.item !== itemId)
    await ShopService.updateBasket(shopUser.value._id, basket.value)
  }

  async function clearBasket() {
    if (!shopUser.value) return
    basket.value = { items: [] }
    await ShopService.updateBasket(shopUser.value._id, basket.value)
  }

  async function fetchOrders() {
    if (!shopUser.value) return
    let response = await ShopService.getOrders(shopUser.value._id)
    if (response.error === 0) {
      shopUser.value.orders = response.data
    } else {
      shopUser.value.orders = []
    }
  }

  async function cancelOrder(orderUuid) {
    if (!shopUser.value) return
    let response = await ShopService.cancelOrder(shopUser.value._id, orderUuid)
    if (response.error === 0) {
      await fetchOrders()
    }
  }

  return { 
    viruses, 
    shopUser, 
    basket,
    shopLogin, 
    shopLogout,
    getAllViruses,
    fetchBasket,
    addToBasket,
    removeFromBasket,
    clearBasket,
    fetchOrders,
    cancelOrder
  }
})
