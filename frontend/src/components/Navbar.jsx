import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { isAuthentificated, whoIsAuthentificated, canManageBouquets } from "../utils/authHelpers";
import { logoutUser } from "../store/authSlice";
import { openPanier } from "../store/panierSlice";

export default function Navbar({ onOpenLogin, onOpenCommandes, onOpenMesAchats }) {
    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth);
    const panierItems = useSelector((state) => state.panier.items);

    const [openDropdown, setOpenDropdown] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const navRef = useRef(null);

    const authenticated = isAuthentificated(auth);
    const isBackoffice = canManageBouquets(auth);
    const labelCompte = authenticated ? whoIsAuthentificated(auth) : "Mon Compte";
    const totalArticles = panierItems.length;

    useEffect(() => {
        setOpenDropdown(null);
    }, [authenticated]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setOpenDropdown(null);
            }
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setOpenDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const toggleDropdown = (name) => {
        setOpenDropdown((prev) => (prev === name ? null : name));
    };

    const handleLogout = async (e) => {
        e.preventDefault();
        setOpenDropdown(null);
        setMobileOpen(false);
        await dispatch(logoutUser());
    };

    return (
        <nav ref={navRef} className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top shadow-sm">
            <div className="container">
                <a className="navbar-brand fw-bold" href="#accueil">
                    <span className="spinner-border spinner-border-sm text-warning me-2"></span>
                    FleurExpress
                </a>

                <button
                    className="navbar-toggler"
                    type="button"
                    aria-expanded={mobileOpen}
                    aria-label="Afficher le menu"
                    onClick={() => setMobileOpen((prev) => !prev)}
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className={`collapse navbar-collapse ${mobileOpen ? "show" : ""}`} id="menuPrincipal">
                    <ul className="navbar-nav ms-auto align-items-lg-center">
                        <li className="nav-item">
                            <a className="nav-link active" href="#accueil" onClick={() => setMobileOpen(false)}>
                                Accueil
                            </a>
                        </li>

                        <li className="nav-item dropdown">
                            <button
                                type="button"
                                className="nav-link dropdown-toggle btn btn-link text-decoration-none"
                                aria-expanded={openDropdown === "boutiques"}
                                onClick={() => toggleDropdown("boutiques")}
                            >
                                Nos boutiques
                            </button>
                            <ul className={`dropdown-menu ${openDropdown === "boutiques" ? "show" : ""}`}>
                                <li>
                                    <a
                                        className="dropdown-item"
                                        href="#bouquets"
                                        onClick={() => {
                                            setOpenDropdown(null);
                                            setMobileOpen(false);
                                        }}
                                    >
                                        Tous nos bouquets
                                    </a>
                                </li>
                                <li>
                                    <a
                                        className="dropdown-item"
                                        href="#commande"
                                        onClick={() => {
                                            setOpenDropdown(null);
                                            setMobileOpen(false);
                                        }}
                                    >
                                        Commander
                                    </a>
                                </li>
                            </ul>
                        </li>

                        <li className="nav-item">
                            <a className="nav-link" href="#conseils" onClick={() => setMobileOpen(false)}>
                                Conseils
                            </a>
                        </li>

                        <li className="nav-item">
                            <a className="nav-link" href="#apropos" onClick={() => setMobileOpen(false)}>
                                À propos
                            </a>
                        </li>

                        <li className="nav-item">
                            <a className="nav-link" href="#contact" onClick={() => setMobileOpen(false)}>
                                Contact
                            </a>
                        </li>

                        {isBackoffice && (
                            <li className="nav-item ms-lg-2 my-1 my-lg-0">
                                <button
                                    type="button"
                                    className="btn btn-outline-light btn-sm fw-semibold"
                                    onClick={() => {
                                        setOpenDropdown(null);
                                        setMobileOpen(false);
                                        onOpenCommandes("toutes");
                                    }}
                                >
                                    Toutes les commandes
                                </button>
                            </li>
                        )}

                        <li className="nav-item ms-lg-2 my-1 my-lg-0">
                            <button
                                type="button"
                                className="btn btn-warning btn-sm fw-semibold"
                                onClick={() => {
                                    setOpenDropdown(null);
                                    setMobileOpen(false);
                                    dispatch(openPanier());
                                }}
                            >
                                Panier ({totalArticles})
                            </button>
                        </li>

                        {!authenticated ? (
                            <li className="nav-item ms-lg-2">
                                <button
                                    type="button"
                                    className="nav-link btn btn-link fw-semibold text-white text-decoration-none"
                                    id="menuCompte"
                                    onClick={() => {
                                        setMobileOpen(false);
                                        onOpenLogin();
                                    }}
                                >
                                    {labelCompte}
                                </button>
                            </li>
                        ) : (
                            <li className="nav-item dropdown ms-lg-2">
                                <button
                                    type="button"
                                    className="nav-link dropdown-toggle btn btn-link fw-semibold text-white text-decoration-none"
                                    id="menuCompte"
                                    aria-expanded={openDropdown === "compte"}
                                    onClick={() => toggleDropdown("compte")}
                                >
                                    {labelCompte}
                                </button>
                                <ul
                                    className={`dropdown-menu dropdown-menu-end ${
                                        openDropdown === "compte" ? "show" : ""
                                    }`}
                                    style={{ right: 0, left: "auto" }}
                                >
                                    <li>
                                        <span className="dropdown-item-text text-muted small">
                                            Connecté : {auth.user?.login} ({auth.user?.role})
                                        </span>
                                    </li>
                                    <li><hr className="dropdown-divider" /></li>
                                    {isBackoffice && (
                                        <li>
                                            <button
                                                type="button"
                                                className="dropdown-item fw-semibold"
                                                onClick={() => {
                                                    setOpenDropdown(null);
                                                    setMobileOpen(false);
                                                    onOpenCommandes("toutes");
                                                }}
                                            >
                                                Toutes les commandes
                                            </button>
                                        </li>
                                    )}
                                    <li>
                                        <button
                                            type="button"
                                            className="dropdown-item"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                setMobileOpen(false);
                                                onOpenMesAchats();
                                            }}
                                        >
                                            Mes achats
                                        </button>
                                    </li>
                                    <li>
                                        <button
                                            type="button"
                                            className="dropdown-item"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                setMobileOpen(false);
                                                onOpenCommandes("mes");
                                            }}
                                        >
                                            Mes commandes
                                        </button>
                                    </li>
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
