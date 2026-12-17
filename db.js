import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  writeBatch
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const COLLECTIONS = ["services", "equipment", "members"];

function friendlyFirestoreError(error) {
  const code = error?.code || "";
  if (code === "permission-denied") {
    return "Sem permissão no Firestore. Publique as regras de acesso (firestore.rules) no Firebase Console.";
  }
  if (code === "not-found" || code === "failed-precondition") {
    return "O Cloud Firestore ainda não foi ativado no projeto relatorio-nutec no Firebase Console.";
  }
  if (code === "unavailable") {
    return "Sem conexão com o servidor. Verifique sua internet; os dados sincronizam ao reconectar.";
  }
  if (code === "invalid-argument") {
    return "Os dados ultrapassaram o limite por registro (1 MB). Tente anexar arquivos menores.";
  }
  return "Não foi possível sincronizar com o banco na nuvem. Tente novamente.";
}

export function createCloudStore(app) {
  const db = getFirestore(app);
  let unsubscribers = [];
  let currentUser = null;
  const loaded = { services: false, equipment: false, members: false };
  const state = { services: [], equipment: [], members: [] };
  const listeners = new Set();

  function emit(event) {
    for (const fn of listeners) {
      try { fn(event); } catch (err) { console.error(err); }
    }
  }

  function stop() {
    for (const unsub of unsubscribers) {
      try { unsub(); } catch {}
    }
    unsubscribers = [];
    currentUser = null;
    loaded.services = false;
    loaded.equipment = false;
    loaded.members = false;
    state.services = [];
    state.equipment = [];
    state.members = [];
    emit({ type: "disconnected", state: { ...state } });
  }

  function start(user) {
    stop();
    if (!user) return;
    currentUser = user;
    emit({ type: "connecting" });

    for (const colName of COLLECTIONS) {
      const unsub = onSnapshot(
        collection(db, colName),
        snapshot => {
          state[colName] = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          loaded[colName] = true;
          const ready = COLLECTIONS.every(name => loaded[name]);
          emit({
            type: ready ? "synced" : "partial",
            collection: colName,
            state: {
              services: [...state.services],
              equipment: [...state.equipment],
              members: [...state.members]
            }
          });
        },
        error => {
          console.error("Erro no listener do Firestore (" + colName + "):", error);
          emit({
            type: "error",
            code: error?.code || "unknown",
            message: friendlyFirestoreError(error)
          });
        }
      );
      unsubscribers.push(unsub);
    }
  }

  function actorMeta() {
    if (!currentUser) return {};
    return {
      updatedByUid: currentUser.uid || "",
      updatedByName: currentUser.displayName || currentUser.email || "",
      updatedByEmail: currentUser.email || ""
    };
  }

  function assertSignedIn() {
    if (!currentUser) {
      throw new Error("Faça login com sua conta Google para salvar alterações.");
    }
  }

  async function saveService(id, payload) {
    assertSignedIn();
    try {
      const clean = {
        type: payload.type || "",
        status: payload.status || "Concluído",
        equipment: payload.equipment || "",
        responsible: payload.responsible || "",
        date: payload.date || "",
        nextDate: payload.nextDate || "",
        details: payload.details || "",
        files: Array.isArray(payload.files) ? payload.files : [],
        ...actorMeta(),
        updatedAt: serverTimestamp()
      };
      if (id) {
        await updateDoc(doc(db, "services", id), clean);
        return id;
      }
      const ref = await addDoc(collection(db, "services"), {
        ...clean,
        createdByUid: currentUser.uid || "",
        createdByName: currentUser.displayName || currentUser.email || "",
        createdByEmail: currentUser.email || "",
        createdAt: serverTimestamp()
      });
      return ref.id;
    } catch (error) {
      console.error("Erro ao salvar ordem de serviço:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  async function deleteService(id) {
    assertSignedIn();
    try {
      await deleteDoc(doc(db, "services", id));
    } catch (error) {
      console.error("Erro ao excluir ordem de serviço:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  async function saveEquipment(id, payload, previousName) {
    assertSignedIn();
    try {
      const clean = {
        name: payload.name || "",
        code: payload.code || "Sem código",
        category: payload.category || "Equipamento técnico",
        location: payload.location || "NUTEC",
        status: payload.status || "Operacional",
        icon: payload.icon || "▣",
        ...actorMeta(),
        updatedAt: serverTimestamp()
      };
      if (id) {
        const batch = writeBatch(db);
        batch.update(doc(db, "equipment", id), clean);
        if (previousName && previousName !== clean.name) {
          for (const s of state.services) {
            if (s.equipment === previousName && s.id) {
              batch.update(doc(db, "services", s.id), {
                equipment: clean.name,
                updatedAt: serverTimestamp()
              });
            }
          }
        }
        await batch.commit();
        return id;
      }
      const ref = await addDoc(collection(db, "equipment"), {
        ...clean,
        createdAt: serverTimestamp()
      });
      return ref.id;
    } catch (error) {
      console.error("Erro ao salvar equipamento:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  async function deleteEquipment(id) {
    assertSignedIn();
    try {
      await deleteDoc(doc(db, "equipment", id));
    } catch (error) {
      console.error("Erro ao excluir equipamento:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  async function saveMember(id, payload, previousName) {
    assertSignedIn();
    try {
      const clean = {
        name: payload.name || "",
        role: payload.role || "Equipe NUTEC",
        email: (payload.email || "").trim().toLowerCase(),
        ...actorMeta(),
        updatedAt: serverTimestamp()
      };
      if (id) {
        const batch = writeBatch(db);
        batch.update(doc(db, "members", id), clean);
        if (previousName && previousName !== clean.name) {
          for (const s of state.services) {
            if (s.responsible === previousName && s.id) {
              batch.update(doc(db, "services", s.id), {
                responsible: clean.name,
                updatedAt: serverTimestamp()
              });
            }
          }
        }
        await batch.commit();
        return id;
      }
      const ref = await addDoc(collection(db, "members"), {
        ...clean,
        createdAt: serverTimestamp()
      });
      return ref.id;
    } catch (error) {
      console.error("Erro ao salvar integrante:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  async function deleteMember(id) {
    assertSignedIn();
    try {
      await deleteDoc(doc(db, "members", id));
    } catch (error) {
      console.error("Erro ao excluir integrante:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  async function importLocalData(localData) {
    assertSignedIn();
    const { members = [], equipment = [], services = [] } = localData || {};
    const ops = [];
    for (const m of members) {
      if (!m?.name) continue;
      ops.push({
        col: "members",
        data: {
          name: String(m.name).trim(),
          role: String(m.role || "Equipe NUTEC").trim(),
          email: String(m.email || "").trim().toLowerCase(),
          ...actorMeta(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }
      });
    }
    for (const e of equipment) {
      if (!e?.name) continue;
      ops.push({
        col: "equipment",
        data: {
          name: String(e.name).trim(),
          code: String(e.code || "Sem código").trim(),
          category: String(e.category || "Equipamento técnico").trim(),
          location: String(e.location || "NUTEC").trim(),
          status: String(e.status || "Operacional").trim(),
          icon: e.icon || "▣",
          ...actorMeta(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }
      });
    }
    for (const s of services) {
      if (!s?.equipment && !s?.details) continue;
      ops.push({
        col: "services",
        data: {
          type: String(s.type || "Revisão"),
          status: String(s.status || "Concluído"),
          equipment: String(s.equipment || ""),
          responsible: String(s.responsible || ""),
          date: String(s.date || ""),
          nextDate: String(s.nextDate || ""),
          details: String(s.details || ""),
          files: Array.isArray(s.files) ? s.files : [],
          createdByUid: currentUser.uid || "",
          createdByName: currentUser.displayName || currentUser.email || "",
          createdByEmail: currentUser.email || "",
          ...actorMeta(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }
      });
    }
    try {
      // Commit in chunks of 400 (Firestore batch limit is 500)
      for (let i = 0; i < ops.length; i += 400) {
        const batch = writeBatch(db);
        for (const op of ops.slice(i, i + 400)) {
          batch.set(doc(collection(db, op.col)), op.data);
        }
        await batch.commit();
      }
      return ops.length;
    } catch (error) {
      console.error("Erro ao importar dados locais para o Firestore:", error);
      throw new Error(friendlyFirestoreError(error));
    }
  }

  return {
    start,
    stop,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    saveService,
    deleteService,
    saveEquipment,
    deleteEquipment,
    saveMember,
    deleteMember,
    importLocalData
  };
}
