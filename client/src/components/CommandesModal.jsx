import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { fetchData } from "../utils/api";
import { canManageBouquets } from "../utils/authHelpers";

export default function CommandesModal({ open, onClose }) {
    const auth = useSelector((state) => state.auth);
    const isBackoffice = canManageBouquets(auth);

    const [activeTab, setActiveTab] = useState("mes");
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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
                            <ul className="nav nav-tabs mb-3">
                                <li className="nav-item">
                                    <button
                                        type="button"
                                        className={`nav-link ${activeTab === "mes" ? "active" : ""}`}
                                        onClick={() => setActiveTab("mes")}
                                    >
                                        Mes commandes
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button
                                        type="button"
                                        className={`nav-link ${activeTab === "toutes" ? "active" : ""}`}
                                        onClick={() => setActiveTab("toutes")}
                                    >
                                        Toutes les commandes
                                    </button>
                                </li>
                            </ul>
                        )}

                        {loading && (
                            <p className="text-center text-muted my-4">Chargement des commandes...</p>
                        )}

                        {error && <div className="alert alert-danger">{error}</div>}

                        {!loading && !error && commandes.length === 0 && (
                            <p className="text-center text-muted my-4">
                                Aucune commande enregistrée.
                            </p>
                        )}

                        {!loading && !error && commandes.length > 0 && (
                            <div className="d-flex flex-column gap-3">
                                {commandes.map((cmd) => (
                                    <div key={cmd.id} className="card shadow-sm">
                                        <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                                            <div>
                                                <strong>Commande #{cmd.id}</strong>
                                                {cmd.user && (
                                                    <span className="badge bg-info text-dark ms-2">
                                                        {cmd.user.nomComplet} (@{cmd.user.login})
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
