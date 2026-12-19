import React, { useEffect, useState } from "react";
import { fetchData } from "../utils/api";

export default function MesAchatsModal({ open, onClose }) {
    const [achats, setAchats] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;

        let cancelled = false;
        const loadAchats = async () => {
            setLoading(true);
            setError("");
            try {
                const data = await fetchData("/api/commandes");
                if (!cancelled) {
                    setAchats(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Impossible de charger votre historique d'achats.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadAchats();
        return () => {
            cancelled = true;
        };
    }, [open]);

    if (!open) return null;

    const totalGlobal = achats.reduce(
        (sum, achat) => sum + Number(achat.montantTotal || 0),
        0
    );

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
                        <h5 className="modal-title">Mes achats</h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="modal-body">
                        {loading && (
                            <p className="text-center text-muted my-4">
                                Chargement de votre historique d'achats...
                            </p>
                        )}

                        {error && <div className="alert alert-danger">{error}</div>}

                        {!loading && !error && achats.length === 0 && (
                            <p className="text-center text-muted my-4">
                                Vous n'avez encore effectué aucun achat.
                            </p>
                        )}

                        {!loading && !error && achats.length > 0 && (
                            <>
                                <div className="alert alert-light border d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                    <span>
                                        Nombre d'achats : <strong>{achats.length}</strong>
                                    </span>
                                    <span>
                                        Total cumulé :{" "}
                                        <strong>{totalGlobal.toFixed(2)} DA</strong>
                                    </span>
                                </div>

                                <div className="d-flex flex-column gap-3">
                                    {achats.map((achat) => (
                                        <div key={achat.id} className="card shadow-sm">
                                            <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
                                                <strong>Achat #{achat.id}</strong>
                                                <small className="text-muted">
                                                    {new Date(achat.date).toLocaleString("fr-FR")}
                                                </small>
                                            </div>

                                            <div className="card-body">
                                                <ul className="list-group list-group-flush">
                                                    {(achat.bouquets || []).map((b, idx) => (
                                                        <li
                                                            key={`${achat.id}-${b.id}-${idx}`}
                                                            className="list-group-item d-flex justify-content-between align-items-center px-0"
                                                        >
                                                            <div className="d-flex align-items-center gap-2">
                                                                {b.image && (
                                                                    <img
                                                                        src={b.image}
                                                                        alt={b.nom}
                                                                        style={{
                                                                            width: "40px",
                                                                            height: "40px",
                                                                            objectFit: "cover",
                                                                            borderRadius: "6px"
                                                                        }}
                                                                    />
                                                                )}
                                                                <span>
                                                                    {b.quantite} × <strong>{b.nom}</strong>{" "}
                                                                    <small className="text-muted">
                                                                        ({Number(b.prixUnitaire).toFixed(2)} DA / u)
                                                                    </small>
                                                                </span>
                                                            </div>
                                                            <span className="fw-semibold">
                                                                {Number(b.sousTotal).toFixed(2)} DA
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <div className="card-footer bg-light text-end fw-bold">
                                                Total : {Number(achat.montantTotal).toFixed(2)} DA
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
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
