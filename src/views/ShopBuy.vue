<template>
  <div class="shop-buy-container">
    <div class="items-section">
      <h2>Articles disponibles</h2>
      <ItemsList></ItemsList>
    </div>
    <div class="basket-section">
      <h2>Votre panier</h2>
      <BasketList></BasketList>
    </div>
  </div>
</template>

<script setup>
import ItemsList from '@/components/ItemsList.vue'
import BasketList from '@/components/BasketList.vue'
</script>

<style scoped>
.shop-buy-container {
  display: flex;
  gap: 20px;
}

.items-section {
  flex: 1;
  padding: 10px;
  border-right: 1px solid #ccc;
}

.basket-section {
  flex: 1;
  padding: 10px;
}
</style>
