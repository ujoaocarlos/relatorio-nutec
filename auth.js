import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { firebaseConfig, firebaseConfigReady } from "./firebase-config.js";
import { createCloudStore } from "./db.js";

const gate = document.getElementById("auth-gate");
const loginButton = document.getElementById("google-login");
const status = document.getElementById("auth-status");
const userLabel = document.getElementById("auth-user-label");
const logoutButton = document.getElementById("logout-button");

function showStatus(message) {
  status.textContent = message;
}

function messageFor(error) {
  const messages = {
    "auth/unauthorized-domain": "Este endereço ainda não foi autorizado no Firebase.",
    "auth/operation-not-allowed": "O login Google ainda não foi ativado no Firebase.",
    "auth/popup-blocked": "O navegador bloqueou a janela do Google. Permita o pop-up e tente novamente.",
    "auth/popup-closed-by-user": "A janela de login foi fechada antes da conclusão.",
    "auth/network-request-failed": "Falha de conexão. Verifique a internet e tente novamente."
  };
  return messages[error?.code] || "Não foi possível entrar. Tente novamente.";
}

if (!firebaseConfigReady) {
  showStatus("Falta preencher firebase-config.js com os dados do app web do Firebase.");
  loginButton.disabled = true;
} else {
  try {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const cloudStore = createCloudStore(app);
    window.nutecCloud = cloudStore;
    window.dispatchEvent(new CustomEvent("nutec:cloud-ready", { detail: cloudStore }));

    const provider = new GoogleAuthProvider();
    auth.languageCode = "pt-BR";
    provider.setCustomParameters({ prompt: "select_account" });
    await setPersistence(auth, browserLocalPersistence);

    getRedirectResult(auth).catch(error => {
      if (error) {
        console.error("Falha no retorno do login Google:", error);
        showStatus(messageFor(error));
        loginButton.disabled = false;
      }
    });

    loginButton.disabled = false;
    loginButton.addEventListener("click", async () => {
      loginButton.disabled = true;
      showStatus("Conectando à sua conta Google…");
      try {
        if (window.matchMedia("(pointer: coarse)").matches) {
          await signInWithRedirect(auth, provider);
        } else {
          await signInWithPopup(auth, provider);
        }
      } catch (error) {
        showStatus(messageFor(error));
        loginButton.disabled = false;
      }
    });

    logoutButton.addEventListener("click", async () => {
      try {
        cloudStore.stop();
        await signOut(auth);
      } catch {
        showStatus("Não foi possível encerrar a sessão. Tente novamente.");
      }
    });

    onAuthStateChanged(auth, user => {
      window.nutecAuthUser = user ? {
        uid: user.uid,
        displayName: user.displayName || "",
        email: user.email || "",
        photoURL: user.photoURL || ""
      } : null;

      gate.hidden = Boolean(user);
      userLabel.hidden = !user;
      logoutButton.hidden = !user;
      if (user) {
        userLabel.textContent = user.displayName || user.email || "Conta Google";
        showStatus("");
        cloudStore.start(window.nutecAuthUser);
      } else {
        cloudStore.stop();
        loginButton.disabled = false;
        showStatus("Entre com a conta Google autorizada para continuar.");
      }
      window.dispatchEvent(new CustomEvent("nutec:auth-changed", { detail: window.nutecAuthUser }));
    });
  } catch (error) {
    console.error("Falha ao iniciar o Firebase Authentication.", error);
    showStatus("Não foi possível iniciar a autenticação. Confira firebase-config.js.");
    loginButton.disabled = true;
  }
}
