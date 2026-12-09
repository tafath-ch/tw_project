import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearAuthError } from "../store/authSlice";

export default function LoginModal({ open, onClose }) {
    const dispatch = useDispatch();
    const { loading, error } = useSelector((state) => state.auth);
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");

    if (!open) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await dispatch(loginUser({ login, password })).unwrap();
            setLogin("");
            setPassword("");
            onClose();
        } catch {
            // L'erreur est déjà stockée dans state.auth.error
        }
    };

    const handleClose = () => {
        dispatch(clearAuthError());
        onClose();
    };

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={handleClose}
        >
            <div
                className="modal-dialog modal-dialog-centered"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-content">
                    <div className="modal-header bg-primary text-white">
                        <h5 className="modal-title">Connexion - Mon Compte</h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={handleClose}
                        ></button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <p className="text-muted">
                                Connectez-vous pour voir les prix, liker et commander vos bouquets.
                            </p>

                            {error && <div className="alert alert-danger">{error}</div>}

                            <div className="mb-3">
                                <label htmlFor="loginInput" className="form-label">Login</label>
                                <input
                                    id="loginInput"
                                    type="text"
                                    className="form-control"
                                    placeholder="Ex: admin, amina, karim"
                                    value={login}
                                    onChange={(e) => setLogin(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="passwordInput" className="form-label">Mot de passe</label>
                                <input
                                    id="passwordInput"
                                    type="password"
                                    className="form-control"
                                    placeholder="Mot de passe"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <small className="text-muted d-block">
                                Comptes (mdp : <code>123456</code>) : <code>admin</code> (Admin), <code>karim</code> (Employé), <code>amina</code> (Client)
                            </small>
                        </div>

                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={handleClose}>
                                Annuler
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? "Connexion..." : "Se connecter"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
