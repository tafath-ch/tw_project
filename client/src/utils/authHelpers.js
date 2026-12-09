import store from "../store/store";

/**
 * Exercice 3 :
 * Consulte l'état global géré par Redux pour déterminer si l'utilisateur est authentifié.
 */
export function isAuthentificated(authState = store.getState().auth) {
    return Boolean(authState?.isAuthenticated && authState?.token && authState?.user);
}

/**
 * Exercice 3 :
 * Retourne le Nom Complet de l'utilisateur authentifié depuis Redux, ou "Mon Compte" sinon.
 */
export function whoIsAuthentificated(authState = store.getState().auth) {
    if (!isAuthentificated(authState)) {
        return "Mon Compte";
    }
    return authState.user.nomComplet || authState.user.login || "Mon Compte";
}

/**
 * Vérifie si l'utilisateur authentifié a accès au backoffice (admin ou employe).
 */
export function canManageBouquets(authState = store.getState().auth) {
    if (!isAuthentificated(authState)) {
        return false;
    }
    return ["admin", "employe"].includes(authState.user.role);
}
