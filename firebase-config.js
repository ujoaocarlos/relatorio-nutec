// Os valores abaixo vêm das configurações do app Web no Firebase Console.
// O firebaseConfig identifica o app; não cole aqui uma chave privada de conta de serviço.
export const firebaseConfig = {
  apiKey: "AIzaSyBPoitLLlH9dVwoKC5lZHLqN05AILpQbUw",
  authDomain: "relatorio-nutec-3daa7.firebaseapp.com",
  projectId: "relatorio-nutec-3daa7",
  storageBucket: "relatorio-nutec-3daa7.firebasestorage.app",
  messagingSenderId: "806264976707",
  appId: "1:806264976707:web:970a93fd987d4e822cabf6"
};

export const firebaseConfigReady = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.length > 0 && !value.includes("PREENCHER")
);
