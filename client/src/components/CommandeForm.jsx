import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { postData } from "../utils/api";
import { isAuthentificated } from "../utils/authHelpers";
import { addItemsToCart, openPanier } from "../store/panierSlice";

export default function CommandeForm({
    bouquets,
    preselectedBouquet,
    onClearPreselection,
    onRequireLogin,
    onOpenMesCommandes
}) {
    const dispatch = useDispatch();
    const auth = useSelector((state) => state.auth);
    const authenticated = isAuthentificated(auth);

    const [lignes, setLignes] = useState([{ bouquetId: "", quantite: 1 }]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    useEffect(() => {
        if (!preselectedBouquet) return;

        setConfirmedOrder(null);
        setError("");
        setLignes((prev) => {
            const targetId = String(preselectedBouquet.id);
            const alreadyIndex = prev.findIndex((l) => String(l.bouquetId) === targetId);
            if (alreadyIndex !== -1) {
                return prev.map((l, idx) =>
                    idx === alreadyIndex
                        ? { ...l, quantite: (Number(l.quantite) || 1) + 1 }
                        : l
                );
            }
            if (prev.length === 1 && !prev[0].bouquetId) {
                return [{ bouquetId: targetId, quantite: 1 }];
            }
            return [...prev, { bouquetId: targetId, quantite: 1 }];
        });

        if (onClearPreselection) {
            onClearPreselection();
        }
    }, [preselectedBouquet, onClearPreselection]);

    const hasPrices = authenticated && bouquets.some((b) => b.prixTotal !== undefined);

    const totalCommande = useMemo(() => {
        if (!hasPrices) return null;
        return lignes.reduce((acc, ligne) => {
            const bouquet = bouquets.find((b) => String(b.id) === String(ligne.bouquetId));
            const qty = Number(ligne.quantite) || 0;
            if (!bouquet || bouquet.prixTotal === undefined || qty <= 0) return acc;
            return acc + Number(bouquet.prixTotal) * qty;
        }, 0);
    }, [lignes, bouquets, hasPrices]);

    const totalQuantite = useMemo(() => {
        return lignes.reduce((acc, ligne) => {
            if (!ligne.bouquetId) return acc;
            const qty = Number(ligne.quantite) || 0;
            return qty > 0 ? acc + qty : acc;
        }, 0);
    }, [lignes]);

    const handleAddLigne = () => {
        setLignes((prev) => [...prev, { bouquetId: "", quantite: 1 }]);
    };

    const handleRemoveLigne = (index) => {
        setLignes((prev) => prev.filter((_, i) => i !== index));
    };

    const handleChangeLigne = (index, field, value) => {
        setLignes((prev) =>
            prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        );
    };

    const buildValidatedItems = () => {
        const grouped = new Map();
        for (const ligne of lignes) {
            const bouquetId = Number(ligne.bouquetId);
            const quantite = Number(ligne.quantite);
            if (!Number.isInteger(bouquetId) || bouquetId <= 0) continue;
            if (!Number.isInteger(quantite) || quantite <= 0) {
                throw new Error("Veuillez saisir une quantité valide (au moins 1).");
            }
            const bouquet = bouquets.find((b) => b.id === bouquetId);
            if (!bouquet) continue;
            const prevQty = grouped.get(bouquetId)?.quantite || 0;
            grouped.set(bouquetId, { bouquet, quantite: prevQty + quantite });
        }
        return Array.from(grouped.values());
    };

    const handleAddSelectionToCart = () => {
        setError("");
        setConfirmedOrder(null);
        try {
            const items = buildValidatedItems();
            if (items.length === 0) {
                setError("Veuillez choisir au moins un bouquet à ajouter au panier.");
                return;
            }
            dispatch(addItemsToCart(items));
            dispatch(openPanier());
        } catch (err) {
            setError(err.message || "Sélection invalide.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setConfirmedOrder(null);

        let items;
        try {
            items = buildValidatedItems();
        } catch (err) {
            setError(err.message || "Formulaire invalide.");
            return;
        }

        if (items.length === 0) {
            setError("Veuillez sélectionner au moins un bouquet à acheter.");
            return;
        }

        if (!authenticated) {
            onRequireLogin();
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                bouquets: items.map((item) => ({
                    bouquetId: item.bouquet.id,
                    quantite: item.quantite
                }))
            };
            const data = await postData("/api/commandes", payload);
            setConfirmedOrder(data.transaction || { id: "-", montantTotal: totalCommande || 0 });
            setLignes([{ bouquetId: "", quantite: 1 }]);
        } catch (err) {
            setError(err.message || "Erreur lors de l'enregistrement de votre commande.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="card shadow-sm border-0 bg-light">
            <div className="card-body p-4">
                <h2 className="mb-2">Commander un bouquet</h2>
                <p className="text-muted mb-4">
                    Remplissez ce formulaire pour acheter un ou plusieurs bouquets de notre boutique.
                </p>

                {!authenticated && (
                    <div className="alert alert-info d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <span>
                            Connectez-vous à votre compte client pour voir les prix et valider votre achat.
                        </span>
                        <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={onRequireLogin}
                        >
                            Se connecter
                        </button>
                    </div>
                )}

                {error && <div className="alert alert-danger">{error}</div>}

                {confirmedOrder && (
                    <div className="alert alert-success d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div>
                            <h6 className="fw-bold mb-1">
                                Achat confirmé ! Commande #{confirmedOrder.id} enregistrée.
                            </h6>
                            <p className="mb-0">
                                Montant total :{" "}
                                <strong>{Number(confirmedOrder.montantTotal || 0).toFixed(2)} DA</strong>
                            </p>
                        </div>
                        {onOpenMesCommandes && (
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-success"
                                onClick={onOpenMesCommandes}
                            >
                                Voir mes commandes
                            </button>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {lignes.map((ligne, index) => {
                        const bouquet = bouquets.find((b) => String(b.id) === String(ligne.bouquetId));
                        const qty = Number(ligne.quantite) || 0;
                        const sousTotal =
                            hasPrices && bouquet && bouquet.prixTotal !== undefined && qty > 0
                                ? Number(bouquet.prixTotal) * qty
                                : null;

                        return (
                            <div key={index} className="row g-2 align-items-end mb-3">
                                <div className="col-md-5">
                                    <label className="form-label">Bouquet souhaité</label>
                                    <select
                                        className="form-select"
                                        value={ligne.bouquetId}
                                        onChange={(e) => handleChangeLigne(index, "bouquetId", e.target.value)}
                                        required
                                    >
                                        <option value="">Choisir un bouquet</option>
                                        {bouquets.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.nom}
                                                {authenticated && b.prixTotal !== undefined
                                                    ? ` - ${Number(b.prixTotal).toFixed(2)} DA`
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-2">
                                    <label className="form-label">Quantité</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        min="1"
                                        value={ligne.quantite}
                                        onChange={(e) => handleChangeLigne(index, "quantite", e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="col-md-3">
                                    <label className="form-label">Sous-total</label>
                                    <input
                                        type="text"
                                        className="form-control bg-white"
                                        value={
                                            sousTotal !== null
                                                ? `${sousTotal.toFixed(2)} DA`
                                                : (authenticated ? "0.00 DA" : "Connexion requise")
                                        }
                                        readOnly
                                    />
                                </div>

                                <div className="col-md-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger w-100"
                                        onClick={() => handleRemoveLigne(index)}
                                        disabled={lignes.length === 1}
                                    >
                                        Retirer
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    <button
                        type="button"
                        className="btn btn-outline-primary btn-sm mb-3"
                        onClick={handleAddLigne}
                    >
                        + Ajouter un autre bouquet
                    </button>

                    <div className="alert alert-light border d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div>
                            <span className="text-muted">Articles sélectionnés : </span>
                            <strong>{totalQuantite}</strong>
                        </div>
                        <div className="fs-5 fw-bold">
                            Total à payer :{" "}
                            {totalCommande !== null
                                ? `${totalCommande.toFixed(2)} DA`
                                : "Connectez-vous pour voir le total"}
                        </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <button
                            type="submit"
                            className="btn btn-success"
                            disabled={submitting || bouquets.length === 0}
                        >
                            {submitting ? "Validation en cours..." : "Valider et acheter"}
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-success"
                            disabled={submitting || bouquets.length === 0}
                            onClick={handleAddSelectionToCart}
                        >
                            + Ajouter au panier
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
