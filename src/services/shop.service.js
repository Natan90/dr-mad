import LocalSource from "@/services/localsource.service.js";

async function shopLoginFromLocalSource(data) {
  return LocalSource.shopLogin(data)
}

async function getAllVirusesFromLocalSource() {
  return LocalSource.getAllViruses()
}

async function shopLogin(data) {
  let response = null;
  try {
    response = await shopLoginFromLocalSource(data)
  }
  catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de se loguer'}
  }
  return response
}

async function getAllViruses() {
  let response = null;
  try {
    response = await getAllVirusesFromLocalSource()
  }
  catch(err) {
    response = {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer la liste des viruses'}
  }
  return response
}

async function getBasket(userId) {
  try {
    return LocalSource.getBasket(userId)
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer le panier'}
  }
}

async function updateBasket(userId, basket) {
  try {
    return LocalSource.updateBasket(userId, basket)
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible de mettre à jour le panier'}
  }
}

async function orderBasket(userId, basket) {
  try {
    return LocalSource.orderBasket(userId, basket)
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible de créer la commande'}
  }
}

async function getOrder(userId, orderUuid) {
  try {
    return LocalSource.getOrder(userId, orderUuid)
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer la commande'}
  }
}

async function payOrder(userId, orderUuid, transactionUuid) {
  try {
    return LocalSource.payOrder({ userId, orderUuid, transactionUuid })
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible de payer la commande'}
  }
}

async function getOrders(userId) {
  try {
    return LocalSource.getOrders(userId)
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible de récupérer les commandes'}
  }
}

async function cancelOrder(userId, orderUuid) {
  try {
    return LocalSource.cancelOrder(userId, orderUuid)
  } catch(err) {
    return {error: 1, status: 404, data: 'erreur réseau, impossible d\'annuler la commande'}
  }
}

export default {
  shopLogin,
  getAllViruses,
  getBasket,
  updateBasket,
  orderBasket,
  getOrder,
  payOrder,
  getOrders,
  cancelOrder,
}