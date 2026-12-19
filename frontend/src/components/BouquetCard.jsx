import React from "react";
import { useSelector } from "react-redux";
import { isAuthentificated, canManageBouquets } from "../utils/authHelpers";

export default function BouquetCard({
    bouquet,
    onToggleLike,
    onShowLikes,
    onAddToCart,
    onSelectForOrder,
    onEdit,
    onDelete
}) {
    const auth = useSelector((state) => state.auth);
    const authenticated = isAuthentificated(auth);
    const isBackoffice = canManageBouquets(auth);
    const hasLikes = authenticated && bouquet.totalLikes !== undefined;
    const hasPrice = authenticated && bouquet.prixTotal !== undefined;

    return (
        <div className="col-12 col-sm-6 col-lg-3">
            <div className="card h-100 shadow-sm">
                <img
                    src={bouquet.image || "/assets/images/roses.jpg"}
                    className="card-img-top"
                    alt={bouquet.nom}
                    style={{ height: "220px", objectFit: "cover" }}
                />

                <div className="card-header bg-primary text-white fw-semibold">
                    {bouquet.nom}
                </div>

                <div className="card-body d-flex flex-column">
                    <p className="card-text">{bouquet.description}</p>

                    {Array.isArray(bouquet.fleurs) && bouquet.fleurs.length > 0 && (
                        <div className="mb-2 d-flex flex-wrap gap-1">
                            {bouquet.fleurs.map((f) => (
                                <span key={f.id} className="badge bg-light text-dark border">
                                    {f.BouquetFleur?.nombre || 1} × {f.nom}
                                </span>
                            ))}
                        </div>
                    )}

                    {hasPrice ? (
                        <p className="fw-bold mt-auto mb-0">
                            Prix : {Number(bouquet.prixTotal).toFixed(2)} DA
                        </p>
                    ) : (
                        <p className="text-muted fst-italic mt-auto mb-0 small">
                            Connectez-vous pour voir le prix
                        </p>
                    )}
                </div>

                <div className="card-footer bg-white d-flex flex-column gap-2">
                    <div className="d-flex justify-content-center align-items-center gap-2">
                        <button
                            type="button"
                            className={`btn btn-sm ${
                                !authenticated
                                    ? "btn-secondary opacity-50"
                                    : bouquet.liked
                                        ? "btn-danger"
                                        : "btn-outline-primary"
                            }`}
                            disabled={!authenticated}
                            onClick={() => onToggleLike(bouquet.id)}
                            title={
                                authenticated
                                    ? (bouquet.liked ? "Retirer votre like" : "Liker ce bouquet")
                                    : "Connectez-vous pour liker"
                            }
                        >
                            {bouquet.liked ? "Unlike ♥" : "Like ♡"}
                        </button>

                        {hasLikes && (
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => onShowLikes(bouquet.id)}
                                title="Voir la liste des utilisateurs qui ont liké"
                            >
                                {bouquet.totalLikes} {bouquet.totalLikes > 1 ? "likes" : "like"}
                            </button>
                        )}
                    </div>

                    {authenticated && (
                        <>
                            <button
                                type="button"
                                className="btn btn-sm btn-success w-100"
                                onClick={() => onAddToCart(bouquet)}
                            >
                                + Ajouter au panier
                            </button>

                            {onSelectForOrder && (
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary w-100"
                                    onClick={() => onSelectForOrder(bouquet)}
                                >
                                    Acheter via formulaire
                                </button>
                            )}

                            {isBackoffice && (
                                <div className="d-flex justify-content-center gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-warning"
                                        onClick={() => onEdit(bouquet)}
                                    >
                                        Modifier
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => onDelete(bouquet)}
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
