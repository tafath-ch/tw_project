import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { isAuthentificated, whoIsAuthentificated } from "../utils/authHelpers";
import { logoutUser } from "../store/authSlice";
import { openPanier, clearCart } from "../store/panierSlice";

export default function Navbar({ onOpenLogin }) {
    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth);
    const panierItems = useSelector((state) => state.panier.items);

    const authenticated = isAuthentificated(auth);
    const labelCompte = authenticated ? whoIsAuthentificated(auth) : "Mon Compte";
    const totalArticles = panierItems.reduce((sum, i) => sum + i.quantite, 0);

    const handleLogout = async (e) => {
        e.preventDefault();
        await dispatch(logoutUser());
        dispatch(clearCart());
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top shadow-sm">
            <div className="container">
                <a className="navbar-brand fw-bold" href="#accueil">
                    <span className="spinner-border spinner-border-sm text-warning me-2"></span>
                    FleurExpress
                </a>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#menuPrincipal"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="menuPrincipal">
                    <ul className="navbar-nav ms-auto align-items-lg-center">
                        <li className="nav-item">
                            <a className="nav-link active" href="#accueil">Accueil</a>
                        </li>

                        <li className="nav-item dropdown">
                            <a
                                className="nav-link dropdown-toggle"
                                href="#bouquets"
                                data-bs-toggle="dropdown"
                            >
                                Nos boutiques
                            </a>
                            <ul className="dropdown-menu">
                                <li>
                                    <a className="dropdown-item" href="#bouquets">
                                        Tous nos bouquets
                                    </a>
                                </li>
                                <li>
                                    <a className="dropdown-item" href="#commande">
                                        Commander
                                    </a>
                                </li>
                            </ul>
                        </li>

                        <li className="nav-item">
                            <a className="nav-link" href="#conseils">Conseils</a>
                        </li>

                        <li className="nav-item">
                            <a className="nav-link" href="#apropos">À propos</a>
                        </li>

                        <li className="nav-item">
                            <a className="nav-link" href="#contact">Contact</a>
                        </li>

                        <li className="nav-item ms-lg-2 my-1 my-lg-0">
                            <button
                                type="button"
                                className="btn btn-warning btn-sm fw-semibold"
                                onClick={() => dispatch(openPanier())}
                            >
                                Panier ({totalArticles})
                            </button>
                        </li>

                        {!authenticated ? (
                            <li className="nav-item">
                                <a
                                    className="nav-link fw-semibold"
                                    href="#compte"
                                    id="menuCompte"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        onOpenLogin();
                                    }}
                                >
                                    {labelCompte}
                                </a>
                            </li>
                        ) : (
                            <li className="nav-item dropdown">
                                <a
                                    className="nav-link dropdown-toggle fw-semibold text-white"
                                    href="#compte"
                                    id="menuCompte"
                                    role="button"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                >
                                    {labelCompte}
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    <li>
                                        <span className="dropdown-item-text text-muted small">
                                            Connecté : {auth.user?.login} ({auth.user?.role})
                                        </span>
                                    </li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <button
                                            type="button"
                                            className="dropdown-item text-danger fw-semibold"
                                            onClick={handleLogout}
                                        >
                                            Logout
                                        </button>
                                    </li>
                                </ul>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}
