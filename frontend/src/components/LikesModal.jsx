import React from "react";

export default function LikesModal({ modalState, onClose }) {
    if (!modalState.open) return null;

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={onClose}
        >
            <div
                className="modal-dialog modal-dialog-centered"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-content">
                    <div className="modal-header bg-primary text-white">
                        <h5 className="modal-title">
                            Utilisateurs ayant liké « {modalState.bouquetName} » ({modalState.totalLikes})
                        </h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={onClose}
                        ></button>
                    </div>

                    <div className="modal-body">
                        {modalState.loading && (
                            <p className="text-center text-muted my-3">Chargement...</p>
                        )}

                        {modalState.error && (
                            <div className="alert alert-danger">{modalState.error}</div>
                        )}

                        {!modalState.loading && !modalState.error && modalState.users.length === 0 && (
                            <p className="text-center text-muted my-3">
                                Aucun utilisateur n'a encore liké ce bouquet.
                            </p>
                        )}

                        {!modalState.loading && !modalState.error && modalState.users.length > 0 && (
                            <ul className="list-group">
                                {modalState.users.map((user) => (
                                    <li
                                        key={user.id}
                                        className="list-group-item d-flex justify-content-between align-items-center"
                                    >
                                        <span className="fw-semibold">{user.nomComplet}</span>
                                        <span className="badge bg-primary rounded-pill">@{user.login}</span>
                                    </li>
                                ))}
                            </ul>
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
