import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    closePanier,
    updateCartQuantity,
    removeFromCart,
    validerAchat
} from "../store/panierSlice";

export default function PanierModal({ onRequireLogin }) {
    const dispatch = useDispatch();
    const { items, isOpen, submitting, error, lastOrder } = useSelector((state) => state.panier);
    const { isAuthenticated } = useSelector((state) => state.auth);

    if (!isOpen) return null;

    const total = items.reduce(
        (acc, item) => acc + Number(item.bouquet.prixTotal || 0) * item.quantite,
        0
    );

    const handleValider = () => {
        if (!isAuthenticated) {
            dispatch(closePanier());
            onRequireLogin();
            return;
        }
        dispatch(validerAchat());
    };

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={() => dispatch(closePanier())}
        >
            <div
                className="modal-dialog modal-lg modal-dialog-centered"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-content">
                    <div className="modal-header bg-success text-white">
                        <h5 className="modal-title">Mon Panier</h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={() => dispatch(closePanier())}
                        ></button>
                    </div>

                    <div className="modal-body">
                        {error && <div className="alert alert-danger">{error}</div>}

                        {lastOrder && (
                            <div className="alert alert-success">
                                <h6 className="fw-bold mb-1">
                                    Commande #{lastOrder.id} validée avec succès !
                                </h6>
                                <p className="mb-1">
                                    Montant total payé :{" "}
                                    <strong>{Number(lastOrder.montantTotal).toFixed(2)} DA</strong>
                                </p>
                                <small className="text-muted">
                                    Date : {new Date(lastOrder.date).toLocaleString("fr-FR")}
                                </small>
                            </div>
                        )}

                        {items.length === 0 ? (
                            <p className="text-center text-muted my-4">
                                Votre panier est vide.
                            </p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead>
                                        <tr>
                                            <th>Bouquet</th>
                                            <th>Prix unitaire</th>
                                            <th>Quantité</th>
                                            <th>Sous-total</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map(({ bouquet, quantite }) => {
                                            const prix = Number(bouquet.prixTotal || 0);
                                            return (
                                                <tr key={bouquet.id}>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <img
                                                                src={bouquet.image || "/assets/images/roses.jpg"}
                                                                alt={bouquet.nom}
                                                                style={{
                                                                    width: "48px",
                                                                    height: "48px",
                                                                    objectFit: "cover",
                                                                    borderRadius: "6px"
                                                                }}
                                                            />
                                                            <span className="fw-semibold">{bouquet.nom}</span>
                                                        </div>
                                                    </td>
                                                    <td>{prix.toFixed(2)} DA</td>
                                                    <td>
                                                        <div className="btn-group btn-group-sm">
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline-secondary"
                                                                onClick={() =>
                                                                    dispatch(updateCartQuantity({
                                                                        bouquetId: bouquet.id,
                                                                        quantite: quantite - 1
                                                                    }))
                                                                }
                                                            >
                                                                -
                                                            </button>
                                                            <span className="btn btn-light disabled">{quantite}</span>
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline-secondary"
                                                                onClick={() =>
                                                                    dispatch(updateCartQuantity({
                                                                        bouquetId: bouquet.id,
                                                                        quantite: quantite + 1
                                                                    }))
                                                                }
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold">{(prix * quantite).toFixed(2)} DA</td>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => dispatch(removeFromCart(bouquet.id))}
                                                        >
                                                            Retirer
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer justify-content-between">
                        <div className="fs-5 fw-bold">
                            Total : {total.toFixed(2)} DA
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => dispatch(closePanier())}
                            >
                                Fermer
                            </button>
                            <button
                                type="button"
                                className="btn btn-success"
                                disabled={items.length === 0 || submitting}
                                onClick={handleValider}
                            >
                                {submitting ? "Validation..." : "Valider l'achat"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
