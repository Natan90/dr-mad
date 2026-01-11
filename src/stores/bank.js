import { ref } from 'vue'
import { defineStore } from 'pinia'

import BankAccountService from '@/services/bankaccount.service'

export const useBankStore = defineStore('bank', () => {

  const currentAccount = ref(null)
  const accountTransactions = ref([])
  const accountNumberState = ref(0)
  const accountAmount = ref(0)

  function resetAccountNumberState() {
    accountNumberState.value = 0
  }

  function clearAccount() {
    currentAccount.value = null
    accountTransactions.value = []
    accountAmount.value = 0
    accountNumberState.value = 0
  }

  async function fetchAccount(number) {
    let response = await BankAccountService.getAccount(number)
    if (response.error === 0) {
      currentAccount.value = response.data
      accountAmount.value = response.data.amount
      accountNumberState.value = 1
      return { success: true }
    } else {
      accountNumberState.value = -1
      return { success: false, message: response.data }
    }
  }

  async function getAccountAmount(number) {
    let response = await BankAccountService.getAccountAmount(number)
    if (response.error === 0) {
      accountAmount.value = response.data
      accountNumberState.value = 1
    } else {
      accountNumberState.value = -1
    }
  }

  async function fetchTransactions() {
    if (!currentAccount.value) return { success: false, message: 'Aucun compte connecté' }
    let response = await BankAccountService.getTransactions(currentAccount.value._id)
    if (response.error === 0) {
      accountTransactions.value = response.data
      return { success: true }
    } else {
      accountTransactions.value = []
      return { success: true }
    }
  }

  async function getAccountTransactions(number) {
    let response = await BankAccountService.getAccountTransactions(number)
    if (response.error === 0) {
      accountTransactions.value = response.data
      accountNumberState.value = 1
    } else {
      accountNumberState.value = -1
    }
  }

  async function createWithdraw(amount) {
    if (!currentAccount.value) return { success: false, message: 'Aucun compte connecté' }
    let response = await BankAccountService.createWithdraw(currentAccount.value._id, amount)
    if (response.error === 0) {
      currentAccount.value.amount = response.data.amount
      accountAmount.value = response.data.amount
      return { success: true, uuid: response.data.uuid, amount: response.data.amount }
    } else {
      return { success: false, message: response.data }
    }
  }

  async function createPayment(amount, destNumber) {
    if (!currentAccount.value) return { success: false, message: 'Aucun compte connecté' }
    let response = await BankAccountService.createPayment(currentAccount.value._id, amount, destNumber)
    if (response.error === 0) {
      currentAccount.value.amount = response.data.amount
      accountAmount.value = response.data.amount
      return { success: true, uuid: response.data.uuid, amount: response.data.amount }
    } else {
      return { success: false, message: response.data }
    }
  }

  return { 
    currentAccount,
    accountAmount, 
    accountTransactions, 
    accountNumberState,
    resetAccountNumberState,
    clearAccount,
    fetchAccount,
    getAccountAmount, 
    getAccountTransactions,
    fetchTransactions,
    createWithdraw,
    createPayment
  }
})
