import React, { useEffect, useMemo, useState } from "react";

export default function BouquetForm({
    fleurs,
    bouquetEnEdition,
    onSubmit,
    onCancel
}) {
    const [nom, setNom] = useState("");
    const [description, setDescription] = useState("");
    const [lignes, setLignes] = useState([{ fleurId: "", nombre: 1 }]);
    const [imageFile, setImageFile] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (bouquetEnEdition) {
            setNom(bouquetEnEdition.nom || "");
            setDescription(bouquetEnEdition.description || "");
            const fleursExistantes = (bouquetEnEdition.fleurs || []).map((f) => ({
                fleurId: String(f.id),
                nombre: f.BouquetFleur?.nombre || 1
            }));
            setLignes(fleursExistantes.length > 0 ? fleursExistantes : [{ fleurId: "", nombre: 1 }]);
            setImageFile(null);
            setError("");
        } else {
            setNom("");
            setDescription("");
            setLignes([{ fleurId: "", nombre: 1 }]);
            setImageFile(null);
            setError("");
        }
    }, [bouquetEnEdition]);

    const prixTotal = useMemo(() => {
        return lignes.reduce((acc, ligne) => {
            const fleur = fleurs.find((f) => String(f.id) === String(ligne.fleurId));
            const qty = Number(ligne.nombre) || 0;
            if (!fleur || qty <= 0) return acc;
            return acc + Number(fleur.prixUnitaire || 0) * qty;
        }, 0);
    }, [lignes, fleurs]);

    const handleAddLigne = () => {
        setLignes((prev) => [...prev, { fleurId: "", nombre: 1 }]);
    };

    const handleRemoveLigne = (index) => {
        setLignes((prev) => prev.filter((_, i) => i !== index));
    };

    const handleChangeLigne = (index, field, value) => {
        setLignes((prev) =>
            prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!nom.trim() || !description.trim()) {
            setError("Le nom et la description sont obligatoires.");
            return;
        }

        const composition = lignes
            .filter((l) => l.fleurId && Number(l.nombre) > 0)
            .map((l) => ({
                fleurId: Number(l.fleurId),
                nombre: Number(l.nombre)
            }));

        if (composition.length === 0) {
            setError("Ajoutez au moins un type de fleur avec une quantité valide.");
            return;
        }

        if (!bouquetEnEdition && !imageFile) {
            setError("Veuillez choisir une image pour le bouquet.");
            return;
        }

        const formData = new FormData();
        formData.append("nom", nom.trim());
        formData.append("description", description.trim());
        formData.append("fleurs", JSON.stringify(composition));
        if (imageFile) {
            formData.append("image", imageFile);
        }

        setSubmitting(true);
        try {
            await onSubmit(formData, bouquetEnEdition ? bouquetEnEdition.id : null);
        } catch (err) {
            setError(err.message || "Erreur lors de l'enregistrement du bouquet.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="card shadow p-4 mb-4">
            <h4 className="mb-3">
                {bouquetEnEdition
                    ? `Modifier le bouquet : ${bouquetEnEdition.nom}`
                    : "Confectionner un nouveau bouquet"}
            </h4>

            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit} encType="multipart/form-data">
                <div className="mb-3">
                    <label htmlFor="nomBouquet" className="form-label">Nom du bouquet</label>
                    <input
                        id="nomBouquet"
                        type="text"
                        className="form-control"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label htmlFor="descriptionBouquet" className="form-label">Description</label>
                    <textarea
                        id="descriptionBouquet"
                        className="form-control"
                        rows="3"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    ></textarea>
                </div>

                <hr />
                <h5>Composition du bouquet</h5>
                <p className="text-muted">
                    Choisissez les fleurs et indiquez la quantité de chacune.
                </p>

                {lignes.map((ligne, index) => {
                    const fleur = fleurs.find((f) => String(f.id) === String(ligne.fleurId));
                    const sousTotal =
                        fleur && Number(ligne.nombre) > 0
                            ? Number(fleur.prixUnitaire || 0) * Number(ligne.nombre)
                            : 0;

                    return (
                        <div key={index} className="row g-2 align-items-end mb-3">
                            <div className="col-md-5">
                                <label className="form-label">Type de fleur</label>
                                <select
                                    className="form-select"
                                    value={ligne.fleurId}
                                    onChange={(e) => handleChangeLigne(index, "fleurId", e.target.value)}
                                    required
                                >
                                    <option value="">Choisir une fleur</option>
                                    {fleurs.map((f) => (
                                        <option key={f.id} value={f.id}>
                                            {f.nom}
                                            {f.prixUnitaire !== undefined
                                                ? ` - ${Number(f.prixUnitaire).toFixed(2)} DA`
                                                : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Quantité</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    min="1"
                                    value={ligne.nombre}
                                    onChange={(e) => handleChangeLigne(index, "nombre", e.target.value)}
                                    required
                                />
                            </div>

                            <div className="col-md-2">
                                <label className="form-label">Sous-total</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={`${sousTotal.toFixed(2)} DA`}
                                    readOnly
                                />
                            </div>

                            <div className="col-md-2">
                                <button
                                    type="button"
                                    className="btn btn-danger w-100"
                                    onClick={() => handleRemoveLigne(index)}
                                    disabled={lignes.length === 1}
                                >
                                    Supprimer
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
                    + Ajouter un type de fleur
                </button>

                <hr />

                <div className="mb-3">
                    <label htmlFor="imageBouquet" className="form-label">
                        Image du bouquet {bouquetEnEdition ? "(laisser vide pour conserver l'actuelle)" : ""}
                    </label>
                    <input
                        id="imageBouquet"
                        type="file"
                        className="form-control"
                        accept="image/*"
                        onChange={(e) => setImageFile(e.target.files[0] || null)}
                    />
                </div>

                <div className="alert alert-light border">
                    <h5>
                        Prix total : <strong>{prixTotal.toFixed(2)} DA</strong>
                    </h5>
                    <small className="text-muted">
                        Calculé à partir des prix unitaires des fleurs et de leurs quantités.
                    </small>
                </div>

                <div className="d-flex flex-wrap gap-2">
                    <button type="submit" className="btn btn-success" disabled={submitting}>
                        {submitting
                            ? "Enregistrement..."
                            : (bouquetEnEdition ? "Enregistrer les modifications" : "Ajouter le bouquet")}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={onCancel}>
                        Annuler
                    </button>
                </div>
            </form>
        </div>
    );
}
