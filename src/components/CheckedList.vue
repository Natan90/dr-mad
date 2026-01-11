<template>
  <div>
    <p v-for="(item, indexRow) in data" :key="indexRow">
      <input type="checkbox"
             v-if="itemCheck"
             :checked="checked[indexRow]"
             @click="$emit('checked-changed',indexRow)"
      >
      <span v-for="(field, indexCol) in fields" :key="indexCol">
        {{item[field]}}
      </span>
      <input 
        v-if="itemAmount" 
        type="number" 
        :value="amounts ? amounts[indexRow] : 1"
        min="1"
        @input="updateAmount(indexRow, $event.target.value)"
        style="width: 60px; margin: 0 5px;"
      >
      <button v-if="itemButton && itemButton.show" color="grey" @click="onItemButtonClick(indexRow)">{{itemButton.text}}</button>
    </p>
    <button v-if="listButton && listButton.show" color="green" @click="onListButtonClick()">{{listButton.text}}</button>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

/* ***************************
  PROPS
 *************************** */
const props = defineProps({
  data: Array, // les données sources
  fields: Array, // le tableau contenant le nom des champs à afficher
  itemCheck: Boolean, // s'il y a des case à cocher
  checked: Array, // le tableau des cases cochées
  itemButton: Object, // l'objet pour les boutons d'items
  listButton: Object, // l'objet pour le bouton de liste
  itemAmount: Boolean, // s'il y a des champs de quantité
  amounts: Array, // le tableau des quantités
})

const emit = defineEmits(['checked-changed', 'item-button-clicked', 'list-button-clicked'])

const localAmounts = ref([])

watch(() => props.data, (newData) => {
  if (newData) {
    localAmounts.value = new Array(newData.length).fill(1)
  }
}, { immediate: true })

watch(() => props.amounts, (newAmounts) => {
  if (newAmounts) {
    localAmounts.value = [...newAmounts]
  }
}, { immediate: true })

function updateAmount(index, value) {
  localAmounts.value[index] = parseInt(value) || 1
}

function onItemButtonClick(index) {
  if (props.itemAmount) {
    emit('item-button-clicked', { index: index, amount: localAmounts.value[index] || 1 })
  } else {
    emit('item-button-clicked', { index: index })
  }
}

function onListButtonClick() {
  if (props.itemAmount) {
    const selectedItems = props.checked
      .map((isChecked, index) => isChecked ? { index: index, amount: localAmounts.value[index] || 1 } : null)
      .filter(item => item !== null)
    emit('list-button-clicked', selectedItems)
  } else {
    const selectedIndices = props.checked
      .map((isChecked, index) => isChecked ? { index: index } : null)
      .filter(item => item !== null)
    emit('list-button-clicked', selectedIndices)
  }
}
</script>