<template>
  <div>
    <h1>Login</h1>

    <div class="form-group">
      <span>login</span><input v-model="login">
    </div>
    <div class="form-group">
      <span>password</span><input type="password" v-model="password">
    </div>
    
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
    
    <button @click="doLogin">Login</button>
    <p v-if="shopStore.shopUser">Connecté en tant que: {{shopStore.shopUser.name}}</p>
  </div>

</template>

<script setup>
/* ***************************
  IMPORTS
 *************************** */
import {ref} from "vue";
import {useRouter} from "vue-router";
import {useShopStore} from "@/stores/shop.js";

/* ***************************
  STATE
 *************************** */
const login = ref('')
const password = ref('')
const errorMessage = ref('')
const shopStore = useShopStore()
const router = useRouter()

/* ***************************
  FUNCTIONS
 *************************** */
async function doLogin() {
  errorMessage.value = ''
  
  if (!login.value || !password.value) {
    errorMessage.value = 'Veuillez entrer un login et un mot de passe'
    return
  }
  
  const result = await shopStore.shopLogin({login: login.value, password: password.value})
  
  if (result.success) {
    router.push('/shop/buy')
  } else {
    errorMessage.value = result.message || 'Login ou mot de passe incorrect'
  }
}

</script>

<style scoped>
.form-group {
  margin: 10px 0;
}

.form-group span {
  display: inline-block;
  width: 80px;
}

.form-group input {
  padding: 5px;
  width: 200px;
}

.error-message {
  color: red;
  margin: 10px 0;
  padding: 10px;
  background-color: #ffe6e6;
  border-radius: 4px;
}

button {
  margin-top: 10px;
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background-color: #45a049;
}
</style>
