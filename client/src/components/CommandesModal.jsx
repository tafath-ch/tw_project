import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { fetchData } from "../utils/api";
import { canManageBouquets, isAdmin } from "../utils/authHelpers";

export default function CommandesModal({ open, onClose, initialTab = "mes" }) {
    const auth = useSelector((state) => state.auth);
    const isBackoffice = canManageBouquets(auth);
    const adminUser = isAdmin(auth);

    const [activeTab, setActiveTab] = useState("mes");
    const [commandes, setCommandes] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;
        const defaultTab = isBackoffice
            ? (initialTab === "toutes" || (initialTab !== "mes" && adminUser) ? "toutes" : initialTab)
            : "mes";
        setActiveTab(defaultTab);
        setSearch("");
    }, [open, initialTab, isBackoffice, adminUser]);

    useEffect(() => {
        if (!open) return;

        let cancelled = false;
        const loadCommandes = async () => {
            setLoading(true);
            setError("");
            try {
                const url =
                    isBackoffice && activeTab === "toutes"
                        ? "/api/commandes/toutes"
                        : "/api/commandes";
                const data = await fetchData(url);
                if (!cancelled) {
                    setCommandes(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Impossible de charger les commandes.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadCommandes();
        return () => {
            cancelled = true;
        };
    }, [open, activeTab, isBackoffice]);

    useEffect(() => {
        if (!isBackoffice && activeTab === "toutes") {
            setActiveTab("mes");
        }
    }, [isBackoffice, activeTab]);

    const filteredCommandes = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return commandes;
        return commandes.filter((cmd) => {
            const idMatch = String(cmd.id).includes(term);
            const nomMatch = (cmd.user?.nomComplet || "").toLowerCase().includes(term);
            const loginMatch = (cmd.user?.login || "").toLowerCase().includes(term);
            const bouquetMatch = (cmd.bouquets || []).some((b) =>
                (b.nom || "").toLowerCase().includes(term)
            );
            return idMatch || nomMatch || loginMatch || bouquetMatch;
        });
    }, [commandes, search]);

    const chiffreAffaires = useMemo(() => {
        return filteredCommandes.reduce((sum, cmd) => sum + Number(cmd.montantTotal || 0), 0);
    }, [filteredCommandes]);

    if (!open) return null;

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={onClose}
        >
            <div
                className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-content">
                    <div className="modal-header bg-primary text-white">
                        <h5 className="modal-title">Historique des commandes</h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="modal-body">
                        {isBackoffice && (
                            <>
                                <ul className="nav nav-tabs mb-3">
                                    <li className="nav-item">
                                        <button
                                            type="button"
                                            className={`nav-link ${activeTab === "toutes" ? "active" : ""}`}
                                            onClick={() => setActiveTab("toutes")}
                                        >
                                            Toutes les commandes
                                        </button>
                                    </li>
                                    <li className="nav-item">
                                        <button
                                            type="button"
                                            className={`nav-link ${activeTab === "mes" ? "active" : ""}`}
                                            onClick={() => setActiveTab("mes")}
                                        >
                                            Mes commandes
                                        </button>
                                    </li>
                                </ul>

                                {activeTab === "toutes" && !loading && !error && (
                                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                        <div className="small text-muted">
                                            <strong>{filteredCommandes.length}</strong> commande(s) · Total :{" "}
                                            <strong>{chiffreAffaires.toFixed(2)} DA</strong>
                                        </div>
                                        <input
                                            type="search"
                                            className="form-control form-control-sm"
                                            style={{ maxWidth: "280px" }}
                                            placeholder="Rechercher client, login, bouquet, #id..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        {loading && (
                            <p className="text-center text-muted my-4">Chargement des commandes...</p>
                        )}

                        {error && <div className="alert alert-danger">{error}</div>}

                        {!loading && !error && filteredCommandes.length === 0 && (
                            <p className="text-center text-muted my-4">
                                Aucune commande enregistrée.
                            </p>
                        )}

                        {!loading && !error && filteredCommandes.length > 0 && (
                            <div className="d-flex flex-column gap-3">
                                {filteredCommandes.map((cmd) => (
                                    <div key={cmd.id} className="card shadow-sm">
                                        <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                                            <div>
                                                <strong>Commande #{cmd.id}</strong>
                                                {cmd.user && (
                                                    <span className="badge bg-info text-dark ms-2">
                                                        {cmd.user.nomComplet} (@{cmd.user.login} · {cmd.user.role})
                                                    </span>
                                                )}
                                            </div>
                                            <small className="text-muted">
                                                {new Date(cmd.date).toLocaleString("fr-FR")}
                                            </small>
                                        </div>

                                        <div className="card-body">
                                            <ul className="list-group list-group-flush">
                                                {(cmd.bouquets || []).map((b, idx) => (
                                                    <li
                                                        key={`${cmd.id}-${b.id}-${idx}`}
                                                        className="list-group-item d-flex justify-content-between align-items-center px-0"
                                                    >
                                                        <span>
                                                            {b.quantite} × <strong>{b.nom}</strong>{" "}
                                                            <small className="text-muted">
                                                                ({Number(b.prixUnitaire).toFixed(2)} DA / u)
                                                            </small>
                                                        </span>
                                                        <span className="fw-semibold">
                                                            {Number(b.sousTotal).toFixed(2)} DA
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="card-footer bg-light text-end fw-bold">
                                            Total : {Number(cmd.montantTotal).toFixed(2)} DA
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Fermer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
