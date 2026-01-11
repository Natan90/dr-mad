<template>
  <div class="data-table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th v-if="itemCheck">select.</th>
          <th v-for="header in headers" :key="header.name">{{ header.label }}</th>
          <th v-if="itemButton">actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in items" :key="index">
          <td v-if="itemCheck">
            <input type="checkbox" v-model="selectedItems[index]" />
          </td>
          <td v-for="header in headers" :key="header.name">
            {{ item[header.name] }}
          </td>
          <td v-if="itemButton">
            <button @click="onItemClicked(item)">
              <slot name="item-button-label">Action</slot>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    
    <div v-if="tableButton" class="table-button-container">
      <button @click="onTableClicked">
        <slot name="table-button-label">Valider</slot>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

/* ***************************
  PROPS
 *************************** */
const props = defineProps({
  headers: {
    type: Array,
    required: true
  },
  items: {
    type: Array,
    required: true
  },
  itemCheck: {
    type: Boolean,
    default: false
  },
  itemButton: {
    type: Boolean,
    default: false
  },
  tableButton: {
    type: Boolean,
    default: false
  }
})

/* ***************************
  EMITS
 *************************** */
const emit = defineEmits(['itemClicked', 'tableClicked'])

/* ***************************
  STATE
 *************************** */
const selectedItems = ref({})

watch(() => props.items, () => {
  selectedItems.value = {}
}, { deep: true })

/* ***************************
  FUNCTIONS
 *************************** */
function onItemClicked(item) {
  emit('itemClicked', item)
}

function onTableClicked() {
  const selected = props.items.filter((item, index) => selectedItems.value[index])
  emit('tableClicked', selected)
}
</script>

<style scoped>
.data-table-container {
  width: 100%;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 10px;
}

.data-table th,
.data-table td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.data-table th {
  background-color: #f4f4f4;
  font-weight: bold;
}

.data-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.data-table tr:hover {
  background-color: #f1f1f1;
}

.table-button-container {
  margin-top: 10px;
}

.table-button-container button {
  padding: 10px 20px;
  cursor: pointer;
}
</style>
