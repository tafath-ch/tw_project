import React from "react";
import { isAuthentificated, whoIsAuthentificated } from "../utils/authHelpers";

export default function Navbar() {
    const labelCompte = isAuthentificated() ? whoIsAuthentificated() : "Mon Compte";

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
                    <ul className="navbar-nav ms-auto">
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

                        <li className="nav-item">
                            <a className="nav-link fw-semibold" href="#compte" id="menuCompte">
                                {labelCompte}
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
