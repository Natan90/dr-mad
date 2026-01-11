import LocalSource from "@/services/localsource.service.js";

// ==================== LOCAL SOURCE FUNCTIONS ====================

async function getAccountAmountFromLocalSource(number) {
  // récupération auprès de la source locale
  return LocalSource.getAccountAmount(number)
}

async function getAccountTransactionsFromLocalSource(number) {
  // récupération auprès de la source locale
  return LocalSource.getAccountTransactions(number)
}

async function getAccountFromLocalSource(number) {
  return LocalSource.getAccount({ number })
}

async function getTransactionsFromLocalSource(idAccount) {
  return LocalSource.getTransactions({ idAccount })
}

async function createWithdrawFromLocalSource(idAccount, amount) {
  return LocalSource.createWithdraw({ idAccount, amount })
}

async function createPaymentFromLocalSource(idAccount, amount, destNumber) {
  return LocalSource.createPayment({ idAccount, amount, destNumber })
}

// ==================== PUBLIC API ====================

async function getAccountAmount(number) {
  let response = null;
  try {
    // changer la méthode appelée quand cette fonctionnalité l'API est prête
    response = await getAccountAmountFromLocalSource(number)
  }
    // NB: le catch n'aura lieu que pour des requête vers l'API, s'il y a une erreur réseau
  catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer le solde'  }
  }
  return response
}

async function getAccountTransactions(number) {
  let response = null;
  try {
    // changer la méthode appelée quand cette fonctionnalité l'API est prête
    response = await getAccountTransactionsFromLocalSource(number)
  }
    // NB: le catch n'aura lieu que pour des requête vers l'API, s'il y a une erreur réseau
  catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer les transactions'  }
  }
  return response
}

/**
 * Récupère les informations complètes d'un compte par son numéro
 * @param number - Le numéro de compte
 * @returns {Promise<{error: number, status: number, data: object}>}
 */
async function getAccount(number) {
  let response = null;
  try {
    response = await getAccountFromLocalSource(number)
  } catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer le compte'}
  }
  return response
}

/**
 * Récupère les transactions liées à un id de compte
 * @param idAccount - L'id du compte
 * @returns {Promise<{error: number, status: number, data: array}>}
 */
async function getTransactions(idAccount) {
  let response = null;
  try {
    response = await getTransactionsFromLocalSource(idAccount)
  } catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer les transactions'}
  }
  return response
}

/**
 * Crée une transaction de retrait (débit simple)
 * @param idAccount - L'id du compte à débiter
 * @param amount - Le montant à retirer
 * @returns {Promise<{error: number, status: number, data: object}>}
 */
async function createWithdraw(idAccount, amount) {
  let response = null;
  try {
    response = await createWithdrawFromLocalSource(idAccount, amount)
  } catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de créer le retrait'}
  }
  return response
}

/**
 * Crée une transaction de virement vers un destinataire
 * @param idAccount - L'id du compte source
 * @param amount - Le montant à transférer
 * @param destNumber - Le numéro de compte du destinataire
 * @returns {Promise<{error: number, status: number, data: object}>}
 */
async function createPayment(idAccount, amount, destNumber) {
  let response = null;
  try {
    response = await createPaymentFromLocalSource(idAccount, amount, destNumber)
  } catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de créer le virement'}
  }
  return response
}

export default {
  getAccountAmount,
  getAccountTransactions,
  getAccount,
  getTransactions,
  createWithdraw,
  createPayment,
}
