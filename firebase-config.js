// Os valores abaixo vêm das configurações do app Web no Firebase Console.
// O firebaseConfig identifica o app; não cole aqui uma chave privada de conta de serviço.
export const firebaseConfig = {
  apiKey: "PREENCHER_API_KEY",
  authDomain: "PREENCHER_PROJECT_ID.firebaseapp.com",
  projectId: "PREENCHER_PROJECT_ID",
  appId: "PREENCHER_APP_ID"
};

export const firebaseConfigReady = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.length > 0 && !value.includes("PREENCHER")
);
