<template>
  <div class="bank-history">
    <slot name="title">
      <h2>Opérations passées</h2>
    </slot>
    
    <div v-if="!bankStore.currentAccount" class="no-account">
      <p>Aucun compte connecté. Veuillez vous connecter.</p>
    </div>
    
    <div v-else>
      <div class="filter-section">
        <div class="checkbox-group">
          <input type="checkbox" id="filterEnabled" v-model="filterEnabled">
          <label for="filterEnabled">Filtrer par période</label>
        </div>
        
        <div v-if="filterEnabled" class="date-filters">
          <div class="form-group">
            <label for="dateFrom">Du :</label>
            <input type="date" id="dateFrom" v-model="dateFrom" @change="validateDates('from')">
          </div>
          <div class="form-group">
            <label for="dateTo">Au :</label>
            <input type="date" id="dateTo" v-model="dateTo" @change="validateDates('to')">
          </div>
        </div>
      </div>
      
      <!-- Tableau des transactions -->
      <DataTable 
        :headers="tableHeaders"
        :items="filteredTransactions"
        itemCheck
        itemButton
        tableButton
        @itemClicked="onItemClicked"
        @tableClicked="onTableClicked"
      >
        <template #item-button-label>Détails</template>
        <template #table-button-label>Voir</template>
      </DataTable>
      
      <div v-if="filteredTransactions.length === 0" class="no-transactions">
        Aucune transaction trouvée.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBankStore } from '@/stores/bank.js'
import DataTable from '@/components/DataTable.vue'

const bankStore = useBankStore()

const filterEnabled = ref(false)
const dateFrom = ref('')
const dateTo = ref('')

const tableHeaders = [
  { label: 'Montant', name: 'amount' },
  { label: 'Date', name: 'formattedDate' },
  { label: 'Type', name: 'type' }
]

onMounted(async () => {
  if (bankStore.currentAccount) {
    await bankStore.fetchTransactions()
  }
})

const formattedTransactions = computed(() => {
  return bankStore.accountTransactions.map(t => {
    const date = new Date(t.date.$date)
    return {
      ...t,
      formattedDate: `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`,
      type: t.amount < 0 ? 'S' : 'D',
      dateObj: date
    }
  }).sort((a, b) => b.dateObj - a.dateObj) 
})

const filteredTransactions = computed(() => {
  if (!filterEnabled.value) {
    return formattedTransactions.value
  }
  
  return formattedTransactions.value.filter(t => {
    const transDate = t.dateObj
    
    if (dateFrom.value && dateTo.value) {
      const from = new Date(dateFrom.value)
      const to = new Date(dateTo.value)
      to.setHours(23, 59, 59)
      return transDate >= from && transDate <= to
    } else if (dateFrom.value) {
      const from = new Date(dateFrom.value)
      return transDate >= from
    } else if (dateTo.value) {
      const to = new Date(dateTo.value)
      to.setHours(23, 59, 59)
      return transDate <= to
    }
    
    return true
  })
})

function validateDates(changed) {
  if (dateFrom.value && dateTo.value) {
    const from = new Date(dateFrom.value)
    const to = new Date(dateTo.value)
    
    if (changed === 'from' && from > to) {
      dateFrom.value = ''
    } else if (changed === 'to' && to < from) {
      dateTo.value = ''
    }
  }
}

function onItemClicked(item) {
  alert('UUID de la transaction : ' + item.uuid)
}

function onTableClicked(selectedItems) {
  if (selectedItems.length === 0) {
    alert('Aucune transaction sélectionnée')
    return
  }
  
  const uuids = selectedItems.map(item => item.uuid).join('\n')
  alert('UUIDs des transactions sélectionnées :\n' + uuids)
}
</script>

<style scoped>
.bank-history {
  padding: 20px;
}

.no-account {
  color: #666;
  font-style: italic;
}

.filter-section {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.date-filters {
  display: flex;
  gap: 20px;
  margin-top: 10px;
}

.form-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-group label {
  font-weight: bold;
}

.form-group input[type="date"] {
  padding: 5px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.no-transactions {
  color: #666;
  font-style: italic;
  margin-top: 20px;
}
</style>
