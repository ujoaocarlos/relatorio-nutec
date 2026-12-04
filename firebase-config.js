// Os valores abaixo vêm das configurações do app Web no Firebase Console.
// O firebaseConfig identifica o app; não cole aqui uma chave privada de conta de serviço.
export const firebaseConfig = {
 apiKey: "AIzaSyAG0oAKg2puq5p0ury3llrqRJgS15P0Rlo",
  authDomain: "relatorio-nutec.firebaseapp.com",
  projectId: "relatorio-nutec",
  storageBucket: "relatorio-nutec.firebasestorage.app",
  messagingSenderId: "1086137048894",
  appId: "1:1086137048894:web:7ca1a921020f822fc0166f"
};

export const firebaseConfigReady = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.length > 0 && !value.includes("PREENCHER")
);
