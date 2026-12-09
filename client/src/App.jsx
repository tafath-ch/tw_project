import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchBouquets,
    createBouquet,
    updateBouquet,
    deleteBouquet,
    toggleLikeBouquet,
    fetchBouquetLikes,
    closeLikesModal
} from "./store/bouquetsSlice";
import { fetchFleurs } from "./store/fleursSlice";
import { verifyToken } from "./store/authSlice";
import { addToCart } from "./store/panierSlice";
import { isAuthentificated, canManageBouquets } from "./utils/authHelpers";
import Navbar from "./components/Navbar";
import Carousel from "./components/Carousel";
import BouquetCard from "./components/BouquetCard";
import BouquetForm from "./components/BouquetForm";
import LikesModal from "./components/LikesModal";
import LoginModal from "./components/LoginModal";
import PanierModal from "./components/PanierModal";
import CommandesModal from "./components/CommandesModal";
import Sections from "./components/Sections";

export default function App() {
    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth);
    const { items: bouquets, loading, error, likesModal } = useSelector((state) => state.bouquets);
    const { items: fleurs } = useSelector((state) => state.fleurs);

    const [showForm, setShowForm] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [showCommandes, setShowCommandes] = useState(false);
    const [bouquetEnEdition, setBouquetEnEdition] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const authenticated = isAuthentificated(auth);
    const isBackoffice = canManageBouquets(auth);

    useEffect(() => {
        if (auth.token) {
            dispatch(verifyToken());
        }
    }, [dispatch]);

    useEffect(() => {
        dispatch(fetchBouquets());
        dispatch(fetchFleurs());
        if (!isBackoffice) {
            setShowForm(false);
            setBouquetEnEdition(null);
        }
    }, [dispatch, auth.isAuthenticated, auth.token, isBackoffice]);

    const handleOpenCreate = () => {
        if (!isBackoffice) {
            return;
        }
        setBouquetEnEdition(null);
        setShowForm(true);
        setFeedback(null);
    };

    const handleOpenEdit = (bouquet) => {
        setBouquetEnEdition(bouquet);
        setShowForm(true);
        setFeedback(null);
        window.scrollTo({ top: document.getElementById("bouquets")?.offsetTop || 0, behavior: "smooth" });
    };

    const handleFormSubmit = async (formData, editId) => {
        if (editId) {
            await dispatch(updateBouquet({ id: editId, formData })).unwrap();
            setFeedback({ type: "success", text: "Bouquet modifié avec succès !" });
        } else {
            await dispatch(createBouquet(formData)).unwrap();
            setFeedback({ type: "success", text: "Bouquet ajouté avec succès !" });
        }
        setShowForm(false);
        setBouquetEnEdition(null);
    };

    const handleDelete = async (bouquet) => {
        if (!window.confirm(`Supprimer le bouquet "${bouquet.nom}" ?`)) {
            return;
        }
        try {
            await dispatch(deleteBouquet(bouquet.id)).unwrap();
            setFeedback({ type: "success", text: `Bouquet "${bouquet.nom}" supprimé.` });
        } catch (err) {
            setFeedback({ type: "danger", text: err || "Erreur lors de la suppression." });
        }
    };

    const handleToggleLike = async (id) => {
        try {
            await dispatch(toggleLikeBouquet(id)).unwrap();
        } catch (err) {
            setFeedback({ type: "danger", text: err || "Erreur lors du Like." });
        }
    };

    const handleShowLikes = (id) => {
        dispatch(fetchBouquetLikes(id));
    };

    const handleAddToCart = (bouquet) => {
        dispatch(addToCart(bouquet));
        setFeedback({ type: "info", text: `« ${bouquet.nom} » ajouté au panier.` });
    };

    return (
        <>
            <Navbar
                onOpenLogin={() => setShowLogin(true)}
                onOpenCommandes={() => setShowCommandes(true)}
            />
            <Carousel />

            <section id="bouquets" className="container my-5">
                <h2 className="text-center mb-4">Nos bouquets</h2>

                {isBackoffice && (
                    <div className="text-center mb-4">
                        <button
                            type="button"
                            className="btn btn-success"
                            onClick={handleOpenCreate}
                        >
                            + Ajouter un bouquet
                        </button>
                    </div>
                )}

                {feedback && (
                    <div className={`alert alert-${feedback.type} alert-dismissible fade show`}>
                        {feedback.text}
                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setFeedback(null)}
                        ></button>
                    </div>
                )}

                {showForm && isBackoffice && (
                    <BouquetForm
                        fleurs={fleurs}
                        bouquetEnEdition={bouquetEnEdition}
                        onSubmit={handleFormSubmit}
                        onCancel={() => {
                            setShowForm(false);
                            setBouquetEnEdition(null);
                        }}
                    />
                )}

                {loading && <p className="text-center">Chargement des bouquets...</p>}
                {error && <div className="alert alert-danger">{error}</div>}

                {!loading && !error && bouquets.length === 0 && (
                    <p className="text-center text-muted">Aucun bouquet disponible.</p>
                )}

                <div className="row g-4">
                    {bouquets.map((bouquet) => (
                        <BouquetCard
                            key={bouquet.id}
                            bouquet={bouquet}
                            onToggleLike={handleToggleLike}
                            onShowLikes={handleShowLikes}
                            onAddToCart={handleAddToCart}
                            onEdit={handleOpenEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            </section>

            <LikesModal
                modalState={likesModal}
                onClose={() => dispatch(closeLikesModal())}
            />

            <LoginModal
                open={showLogin}
                onClose={() => setShowLogin(false)}
            />

            <PanierModal
                onRequireLogin={() => setShowLogin(true)}
            />

            <CommandesModal
                open={showCommandes}
                onClose={() => setShowCommandes(false)}
            />

            <Sections />
        </>
    );
}
