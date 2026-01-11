import { items, shopusers, bankaccounts, transactions } from '@/datasource/data.js'
import {v4 as uuidv4} from 'uuid'
import bcrypt from 'bcryptjs'

/* Les fonctions ci-dessous doivent mimer ce que renvoie l'API en fonction des requêtes possibles.

  Dans certains cas, ces fonctions vont avoir des paramètres afin de filtrer les données qui se trouvent dans data.js
  Il est fortement conseillé que ces paramètres soient les mêmes que ceux qu'il faudrait envoyer à l'API.

  IMPORTANT : toutes les requêtes à l'API DOIVENT renvoyer un objet JSON au format {error: ..., status: ..., data: ...}
  Cela implique que toutes les foncitons ci-dessous renvoient un objet selon ce format.
 */

/**
 * Si le login et le mot de passe sont fournis, que le login correspond à un utilisateur existant,
 * shopLogin() renvoie un objet contenant uniquement l'id, le nom, le login, l'email
 * et un identifiant de session sous forme d'un uuid. Sinon, un texte d'erreur est renvoyé.
 * @param data
 * @returns {{error: number, status: number, data: string}|{error: number, status: number, data: {_id: string | *, name: string | *, login: string | *, email: string | *, session}}}
 */
function shopLogin(data) {
  if ((!data.login) || (!data.password)) return {error: 1, status: 404, data: 'aucun login/pass fourni'}
  let user = shopusers.find(e => e.login === data.login)
  if (!user) return {error: 1, status: 404, data: 'login/pass incorrect'}
  const passwordMatch = bcrypt.compareSync(data.password, user.password)
  if (!passwordMatch) return {error: 1, status: 404, data: 'login/pass incorrect'}
  if (!user.session) {
    user.session = uuidv4()
  }
  let u = {
    _id: user._id,
    name: user.name,
    login: user.login,
    email: user.email,
    session: user.session
  }
  return {error: 0, status: 200, data: u}
}

/**
 * getAllViruses() renvoie un tableau d'items dont le format est le même que celui stockée en source locale (donc aussi en BdD côté API)
 * @returns {{error: number, data}}
 */
function getAllViruses() {
  return {error: 0, data: items}
}

/**
 * Si un n° est fourni et qu'il correspond à un compte existant, getAccountAmount() renvoie uniquement le solde
 * du compte, sinon un texte d'erreur.
 * @param number
 * @returns {{error: number, status: number, data: string}|{error: number, status: number, data: number | *}}
 */
function getAccountAmount(number) {
  if (!number) return {error: 1, status: 404, data: 'aucun numéro de compte bancaire fourni'}
  let account = bankaccounts.find(a => a.number === number)
  if (!account) return {error: 1, status: 404, data: 'numéro de compte bancaire incorrect'}
  return {error: 0, status: 200, data: account.amount}
}

/**
 * Si un n° est fourni et qu'il correspond à un compte existant, getAccountTransactions() renvoie uniquement le solde
 * du compte, sinon un texte d'erreur.
 * @param number
 * @returns {{error: number, status: number, data: ({_id: string, amount: number, account: string, date: {$date: string}, uuid: string}|{_id: string, amount: number, account: string, date: {$date: string}, uuid: string}|{_id: string, amount: number, account: string, date: {$date: string}, uuid: string})[]}|{error: number, status: number, data: string}}
 */
function getAccountTransactions(number) {
  if (!number) return {error: 1, status: 404, data: 'aucun numéro de compte bancaire fourni'}
  let account = bankaccounts.find(a => a.number === number)
  if (!account) return {error: 1, status: 404, data: 'numéro de compte bancaire incorrect'}
  // récupérer les transaction grâce à l'_id du compte
  let trans = transactions.filter(t => t.account === account._id)
  return {error: 0, status: 200, data: trans}
}

/**
 * Récupère le panier d'un utilisateur
 * @param userId - L'id de l'utilisateur
 * @returns {{error: number, status: number, data: object}}
 */
function getBasket(userId) {
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  if (user.basket == null) user.basket = { items: [] }
  let basket = JSON.parse(JSON.stringify(user.basket))
  return {error: 0, status: 200, data: basket}
}

/**
 * Met à jour le panier d'un utilisateur
 * @param userId - L'id de l'utilisateur
 * @param basket - Le nouveau panier
 * @returns {{error: number, status: number, data: object}}
 */
function updateBasket(userId, basket) {
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  // Met à jour le panier de l'utilisateur
  user.basket = JSON.parse(JSON.stringify(basket))
  return {error: 0, status: 200, data: 'panier mis à jour'}
}

/**
 * Crée une commande à partir d'un panier
 * @param userId - L'id de l'utilisateur
 * @param basket - Le panier à commander
 * @returns {{error: number, status: number, data: object}}
 */
function orderBasket(userId, basket) {
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  if (!basket || !basket.items || basket.items.length === 0) {
    return {error: 1, status: 400, data: 'panier vide'}
  }
  
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  
  if (!user.orders) user.orders = []
  
  let orderItems = []
  let total = 0
  
  for (let basketItem of basket.items) {
    let virus = items.find(i => i._id === basketItem.item)
    if (!virus) continue
    
    let itemPrice = virus.price * basketItem.amount
    if (virus.promotion && virus.promotion.length > 0) {
      const applicablePromos = virus.promotion
        .filter(p => basketItem.amount >= p.amount)
        .sort((a, b) => b.discount - a.discount)
      
      if (applicablePromos.length > 0) {
        const discount = applicablePromos[0].discount
        itemPrice = Math.round(itemPrice * (100 - discount) / 100)
      }
    }
    total += itemPrice
    
    orderItems.push({
      item: {
        name: virus.name,
        description: virus.description,
        price: virus.price,
        promotion: virus.promotion,
        object: virus.object
      },
      amount: basketItem.amount,
      _id: uuidv4()
    })
  }
  
  let order = {
    items: orderItems,
    date: new Date(),
    total: total,
    status: 'waiting_payment',
    uuid: uuidv4(),
    _id: uuidv4()
  }
  
  // Ajouter la commande à l'utilisateur
  user.orders.push(order)
  
  return {error: 0, status: 200, data: {uuid: order.uuid}}
}

/**
 * Récupère une commande par son uuid
 * @param userId - L'id de l'utilisateur
 * @param orderUuid - L'uuid de la commande
 * @returns {{error: number, status: number, data: object}}
 */
function getOrder(userId, orderUuid) {
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  if (!orderUuid) return {error: 1, status: 404, data: 'aucun uuid de commande fourni'}
  
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  
  if (!user.orders) return {error: 1, status: 404, data: 'commande non trouvée'}
  
  let order = user.orders.find(o => o.uuid === orderUuid)
  if (!order) return {error: 1, status: 404, data: 'commande non trouvée'}
  
  // Retourne un clone de la commande
  return {error: 0, status: 200, data: JSON.parse(JSON.stringify(order))}
}

/**
 * Paye une commande (change son statut à "finalized")
 * Vérifie qu'une transaction bancaire valide existe pour le paiement
 * @param data - Objet contenant userId, orderUuid, et transactionUuid
 * @returns {{error: number, status: number, data: string}}
 */
function payOrder(data) {
  const { userId, orderUuid, transactionUuid } = data
  
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  if (!orderUuid) return {error: 1, status: 404, data: 'aucun uuid de commande fourni'}
  if (!transactionUuid) return {error: 1, status: 404, data: 'aucun uuid de transaction fourni'}
  
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  
  if (!user.orders) return {error: 1, status: 404, data: 'commande non trouvée'}
  
  let order = user.orders.find(o => o.uuid === orderUuid)
  if (!order) return {error: 1, status: 404, data: 'commande non trouvée'}
  
  if (order.status !== 'waiting_payment') {
    return {error: 1, status: 400, data: 'cette commande ne peut pas être payée'}
  }
  
  // Vérifier la transaction bancaire
  // L'id du compte de la boutique est "65d721c44399ae9c8321832c"
  const shopAccountId = "65d721c44399ae9c8321832c"
  
  // Rechercher la transaction par uuid
  let transaction = transactions.find(t => t.uuid === transactionUuid)
  if (!transaction) {
    return {error: 1, status: 404, data: 'transaction bancaire non trouvée'}
  }
  
  // Vérifier que le montant correspond (en négatif car c'est un paiement)
  if (transaction.amount !== -order.total) {
    return {error: 1, status: 400, data: 'le montant de la transaction ne correspond pas au montant de la commande'}
  }
  
  // Vérifier que le destinataire est bien le compte de la boutique
  if (transaction.destination !== shopAccountId) {
    return {error: 1, status: 400, data: 'la transaction n\'est pas destinée au compte de la boutique'}
  }
  
  order.status = 'finalized'
  return {error: 0, status: 200, data: 'commande payée'}
}

/**
 * Récupère toutes les commandes d'un utilisateur
 * @param userId - L'id de l'utilisateur
 * @returns {{error: number, status: number, data: array}}
 */
function getOrders(userId) {
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  
  if (!user.orders) return {error: 0, status: 200, data: []}
  
  // Retourne un clone des commandes
  return {error: 0, status: 200, data: JSON.parse(JSON.stringify(user.orders))}
}

/**
 * Annule une commande (change son statut à "cancelled")
 * @param userId - L'id de l'utilisateur
 * @param orderUuid - L'uuid de la commande
 * @returns {{error: number, status: number, data: string}}
 */
function cancelOrder(userId, orderUuid) {
  if (!userId) return {error: 1, status: 404, data: 'aucun id utilisateur fourni'}
  if (!orderUuid) return {error: 1, status: 404, data: 'aucun uuid de commande fourni'}
  
  let user = shopusers.find(u => u._id === userId)
  if (!user) return {error: 1, status: 404, data: 'utilisateur non trouvé'}
  
  if (!user.orders) return {error: 1, status: 404, data: 'commande non trouvée'}
  
  let order = user.orders.find(o => o.uuid === orderUuid)
  if (!order) return {error: 1, status: 404, data: 'commande non trouvée'}
  
  if (order.status !== 'waiting_payment') {
    return {error: 1, status: 400, data: 'cette commande ne peut pas être annulée'}
  }
  
  order.status = 'cancelled'
  return {error: 0, status: 200, data: 'commande annulée'}
}

// ==================== BANK FUNCTIONS ====================

/**
 * Récupère les informations d'un compte bancaire par son numéro
 * @param data - Objet contenant number (numéro de compte)
 * @returns {{error: number, status: number, data: object}}
 */
function getAccount(data) {
  if (!data.number) return {error: 1, status: 404, data: 'aucun numéro de compte fourni'}
  let account = bankaccounts.find(a => a.number === data.number)
  if (!account) return {error: 1, status: 404, data: 'numéro de compte invalide'}
  // Retourner une copie de l'objet compte
  return {error: 0, status: 200, data: JSON.parse(JSON.stringify(account))}
}

/**
 * Récupère toutes les transactions liées à un id de compte
 * @param data - Objet contenant idAccount
 * @returns {{error: number, status: number, data: array}}
 */
function getTransactions(data) {
  if (!data.idAccount) return {error: 1, status: 404, data: 'aucun id de compte fourni'}
  
  // Vérifier que le compte existe
  let account = bankaccounts.find(a => a._id === data.idAccount)
  if (!account) return {error: 1, status: 404, data: 'compte non trouvé'}
  
  // Récupérer les transactions où le compte est source OU destination
  let trans = transactions.filter(t => t.account === data.idAccount || t.destination === data.idAccount)
  
  if (trans.length === 0) {
    return {error: 1, status: 404, data: 'aucune transaction pour ce compte'}
  }
  
  // Retourner des copies des transactions
  return {error: 0, status: 200, data: JSON.parse(JSON.stringify(trans))}
}

/**
 * Crée une transaction de retrait (débit)
 * @param data - Objet contenant idAccount et amount
 * @returns {{error: number, status: number, data: object}}
 */
function createWithdraw(data) {
  if (!data.idAccount) return {error: 1, status: 404, data: 'id de compte invalide'}
  if (!data.amount || data.amount <= 0) return {error: 1, status: 400, data: 'montant invalide'}
  
  let account = bankaccounts.find(a => a._id === data.idAccount)
  if (!account) return {error: 1, status: 404, data: 'id de compte invalide'}
  
  // Créer la transaction de débit
  const newTransaction = {
    _id: uuidv4(),
    amount: -Math.abs(data.amount), // Montant négatif pour un débit
    account: data.idAccount,
    date: { $date: new Date().toISOString() },
    uuid: uuidv4()
  }
  
  // Ajouter la transaction
  transactions.push(newTransaction)
  
  // Débiter le compte
  account.amount -= Math.abs(data.amount)
  
  return {error: 0, status: 200, data: { uuid: newTransaction.uuid, amount: account.amount }}
}

/**
 * Crée une transaction de virement (paiement vers un destinataire)
 * @param data - Objet contenant idAccount, amount, et destNumber
 * @returns {{error: number, status: number, data: object}}
 */
function createPayment(data) {
  if (!data.idAccount) return {error: 1, status: 404, data: 'id de compte invalide'}
  if (!data.amount || data.amount <= 0) return {error: 1, status: 400, data: 'montant invalide'}
  if (!data.destNumber) return {error: 1, status: 404, data: 'numéro de compte destinataire non fourni'}
  
  let sourceAccount = bankaccounts.find(a => a._id === data.idAccount)
  if (!sourceAccount) return {error: 1, status: 404, data: 'id de compte invalide'}
  
  let destAccount = bankaccounts.find(a => a.number === data.destNumber)
  if (!destAccount) return {error: 1, status: 404, data: 'compte destinataire inexistant'}
  
  const transactionDate = new Date().toISOString()
  
  // Créer la transaction de débit (source)
  const debitTransaction = {
    _id: uuidv4(),
    amount: -Math.abs(data.amount), // Montant négatif pour le débit
    account: data.idAccount,
    destination: destAccount._id, // L'id du compte destinataire
    date: { $date: transactionDate },
    uuid: uuidv4()
  }
  
  // Créer la transaction de crédit (destination)
  const creditTransaction = {
    _id: uuidv4(),
    amount: Math.abs(data.amount), // Montant positif pour le crédit
    account: destAccount._id,
    date: { $date: transactionDate },
    uuid: uuidv4()
  }
  
  // Ajouter les transactions
  transactions.push(debitTransaction)
  transactions.push(creditTransaction)
  
  // Mettre à jour les soldes
  sourceAccount.amount -= Math.abs(data.amount)
  destAccount.amount += Math.abs(data.amount)
  
  return {error: 0, status: 200, data: { uuid: debitTransaction.uuid, amount: sourceAccount.amount }}
}

export default{
  shopLogin,
  getAllViruses,
  getAccountAmount,
  getAccountTransactions,
  getBasket,
  updateBasket,
  orderBasket,
  getOrder,
  payOrder,
  getOrders,
  cancelOrder,
}