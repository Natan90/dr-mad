<template>
  <div>
    <CheckedList 
      :data="formattedViruses"
      :fields="['name', 'price', 'promotionText']"
      :item-check="true"
      :checked="checked"
      :item-button="{show: true, text:'Ajouter au panier'}"
      :list-button="{show: true, text:'Ajouter sélection au panier'}"
      :item-amount="true"
      :amounts="amounts"
      @checked-changed="changeSelection($event)"
      @item-button-clicked="addToBasket($event)"
      @list-button-clicked="addSelectedToBasket()"
    >
    </CheckedList>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import CheckedList from '@/components/CheckedList.vue'
import { useShopStore } from '@/stores/shop.js'

const shopStore = useShopStore()

const checked = ref([])
const amounts = ref([])

const formattedViruses = computed(() => {
  return shopStore.viruses.map(virus => {
    let promotionText = ''
    if (virus.promotion && virus.promotion.length > 0) {
      promotionText = virus.promotion.map(p => `-${p.discount}% dès ${p.amount} unités`).join(', ')
    }
    return {
      ...virus,
      promotionText: promotionText || 'Aucune promotion'
    }
  })
})

watch(() => shopStore.viruses, (newViruses) => {
  checked.value = new Array(newViruses.length).fill(false)
  amounts.value = new Array(newViruses.length).fill(1)
}, { immediate: true })

function changeSelection(index) {
  checked.value[index] = !checked.value[index]
}

async function addToBasket(data) {
  const { index, amount } = data
  const virus = shopStore.viruses[index]
  if (virus && amount > 0) {
    await shopStore.addToBasket(virus._id, amount)
  }
}

async function addSelectedToBasket(data) {
  if (!data || !Array.isArray(data)) return
  
  for (const item of data) {
    const virus = shopStore.viruses[item.index]
    if (virus && item.amount > 0) {
      await shopStore.addToBasket(virus._id, item.amount)
    }
  }
  
  checked.value = checked.value.map(() => false)
}
</script>

<style scoped>
div {
  padding: 10px;
}
</style>
