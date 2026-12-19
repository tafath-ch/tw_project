

console.log("Fichier bouquets.js chargé !");

let myBouquets = [];
let fleursDisponibles = [];
let utilisateurConnecte = null;
let brouillonActuel = null;

// ======================================
// 1. ELEMENTS HTML
// ======================================

function element(id) {
    return document.getElementById(id);
}


// ======================================
// 1.1. GESTION DU MENU MON COMPTE
// ======================================

// ======================================
// 1.1. GESTION DU MENU MON COMPTE
// ======================================

function isAuthentificated() {
    return utilisateurConnecte !== null;
}

function whoIsAuthentificated() {

    if (!isAuthentificated()) {
        return "Mon Compte";
    }

    return utilisateurConnecte.nomComplet ||
           utilisateurConnecte.login ||
           "Mon Compte";
}

function afficherMenuCompte() {

    const menuCompte = element("menuCompte");

    if (!menuCompte) return;

    menuCompte.textContent = whoIsAuthentificated();
}

// ======================================
// 2. CHARGER LES BOUQUETS
// ======================================

async function chargerBouquets() {

    const liste = element("listeBouquets");

    try {

        const reponse = await fetch("/api/bouquets");

        if (!reponse.ok) {
            throw new Error("Erreur HTTP : " + reponse.status);
        }

        myBouquets = await reponse.json();

        afficherBouquets();

        console.log("Bouquets chargés :", myBouquets);

    } catch (erreur) {

        console.error("Erreur de chargement :", erreur);

        liste.innerHTML = `
            <p class="text-danger text-center">
                Impossible de charger les bouquets.
            </p>
        `;
    }
}

// ======================================
// 3. AFFICHER LES BOUQUETS
// ======================================

function afficherBouquets() {

    const liste = element("listeBouquets");

    liste.innerHTML = "";

    if (myBouquets.length === 0) {

        liste.innerHTML = `
            <p class="text-center text-muted">
                Aucun bouquet disponible.
            </p>
        `;

        return;
    }

    myBouquets.forEach(bouquet => {

        const colonne = document.createElement("div");

        colonne.className = "col-12 col-sm-6 col-lg-3";

        const image = bouquet.image || "";

        colonne.innerHTML = `
            <div class="card h-100 shadow-sm">

                <img
                    src="${image}"
                    class="card-img-top"
                    alt="${bouquet.nom}"
                    style="height:220px;object-fit:cover;"
                >

                <div class="card-header bg-primary text-white">
                    ${bouquet.nom}
                </div>

                <div class="card-body">

                    <p class="card-text">
                        ${bouquet.description || ""}
                    </p>

                    <p class="fw-bold">
                        Prix : ${Number(bouquet.prixTotal || 0).toFixed(2)} DA
                    </p>

                </div>

                <div class="card-footer text-center">

                    <button
                        class="btn ${
                            bouquet.liked
                                ? "btn-danger"
                                : "btn-outline-primary"
                        }"
                        onclick="changerLike(${bouquet.id})"
                        ${!isAuthentificated() ? "disabled" : ""}
                    >
                        ${
                            bouquet.liked
                                ? "Unlike ♥"
                                : "Like ♡"
                        }
                        (${bouquet.totalLikes || 0})
                    </button>

                </div>

            </div>
        `;

        liste.appendChild(colonne);

    });
}

// ======================================
// 4. LIKE / UNLIKE
// ======================================

async function changerLike(id) {

    try {

        const reponse = await fetch(
            `/api/bouquets/${id}/like`,
            {
                method: "POST"
            }
        );

        const resultat = await reponse.json();

        if (reponse.status === 401) {

            alert("Connectez-vous pour liker un bouquet.");

            return;
        }

        if (!reponse.ok) {

            throw new Error(
                resultat.message || "Erreur lors du Like."
            );
        }

        const bouquet = myBouquets.find(b => b.id === id);

        if (bouquet) {

            bouquet.liked = resultat.liked;
            bouquet.totalLikes = resultat.totalLikes;

        }

        afficherBouquets();

    } catch (erreur) {

        console.error("Erreur Like :", erreur);

        alert(erreur.message);
    }
}

// ======================================
// 5. VERIFIER LA SESSION
// ======================================

async function verifierSession() {

    try {

        const reponse = await fetch("/api/session");

        const resultat = await reponse.json();

        if (resultat.connecte) {

            utilisateurConnecte =
                resultat.user || resultat.utilisateur;

            afficherEmploye();

        } else {

            utilisateurConnecte = null;

            cacherEmploye();
        }

        afficherMenuCompte();

    } catch (erreur) {

        console.error("Erreur session :", erreur);
    }
}

// ======================================
// 6. AFFICHER / CACHER L'EMPLOYE
// ======================================

function afficherEmploye() {

    element("zoneEmploye").classList.remove("d-none");

    element("nomEmploye").textContent =
        utilisateurConnecte.nomComplet ||
        utilisateurConnecte.login;

    afficherMenuCompte();
}

function cacherEmploye() {

    element("zoneEmploye").classList.add("d-none");

    element("nomEmploye").textContent = "";

    afficherMenuCompte();
}

// ======================================
// 7. OUVRIR LA FENETRE DE CONNEXION
// ======================================

function ouvrirConnexion() {

    const modal = bootstrap.Modal.getOrCreateInstance(
        element("modalConnexion")
    );

    element("messageConnexion").innerHTML = "";

    element("formConnexion").reset();

    modal.show();
}

// ======================================
// 8. CONNEXION EMPLOYE
// ======================================

async function connecterEmploye(event) {

    event.preventDefault();

    const login = element("login").value.trim();

    const motDePasse = element("motDePasse").value;

    const message = element("messageConnexion");

    try {

        const reponse = await fetch("/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                login,
                motDePasse
            })

        });

        const resultat = await reponse.json();

        if (!reponse.ok) {

            throw new Error(
                resultat.message || "Identifiants incorrects."
            );
        }

        utilisateurConnecte =
            resultat.user || resultat.utilisateur;

        if (!utilisateurConnecte) {

            throw new Error(
                "Les informations de l'utilisateur sont absentes."
            );
        }

        afficherEmploye();

        afficherMenuCompte();

        // Fermer la fenêtre de connexion
        bootstrap.Modal.getOrCreateInstance(
            element("modalConnexion")
        ).hide();

        // Charger les fleurs et les brouillons
        await chargerFleurs();

        await chargerBrouillons();

        // Afficher le formulaire
        element("formulaireBouquet").classList.remove("d-none");

        console.log("Employé connecté :", utilisateurConnecte);

    } catch (erreur) {

        message.innerHTML = `
            <div class="alert alert-danger">
                ${erreur.message}
            </div>
        `;

        console.error("Erreur connexion :", erreur);
    }
}

// ======================================
// 9. DECONNEXION
// ======================================

async function deconnecterEmploye() {

    try {

        const reponse = await fetch("/api/logout", {
            method: "POST"
        });

        if (!reponse.ok) {
            throw new Error("Erreur pendant la déconnexion.");
        }

        utilisateurConnecte = null;

        brouillonActuel = null;

        cacherEmploye();

        afficherMenuCompte();

        element("formulaireBouquet").classList.add("d-none");

        element("formAjoutBouquet").reset();

        element("listeFleursConfection").innerHTML = "";

        element("listeBrouillons").innerHTML =
            '<option value="">Nouveau bouquet</option>';

        await chargerBouquets();

        alert("Déconnexion réussie.");

    } catch (erreur) {

        alert(erreur.message);

    }
}

// ======================================
// 10. CHARGER LES FLEURS DEPUIS SQLITE
// ======================================

async function chargerFleurs() {

    try {

        const reponse = await fetch("/api/fleurs");

        if (!reponse.ok) {
            throw new Error("Impossible de charger les fleurs.");
        }

        fleursDisponibles = await reponse.json();

        element("listeFleursConfection").innerHTML = "";

        ajouterLigneFleur();

        console.log("Fleurs disponibles :", fleursDisponibles);

    } catch (erreur) {

        console.error(erreur);

        alert(erreur.message);
    }
}

// ======================================
// 11. AJOUTER UNE LIGNE DE FLEUR
// ======================================

function ajouterLigneFleur(fleurId = "", quantite = 1) {

    const conteneur = element("listeFleursConfection");

    const ligne = document.createElement("div");

    ligne.className = "row g-2 align-items-end mb-3 ligne-fleur";

    let options = `
        <option value="">Choisir une fleur</option>
    `;

    fleursDisponibles.forEach(fleur => {

        options += `
            <option value="${fleur.id}">
                ${fleur.nom} - ${Number(fleur.prixUnitaire).toFixed(2)} DA
            </option>
        `;

    });

    ligne.innerHTML = `

        <div class="col-md-5">

            <label class="form-label">Type de fleur</label>

            <select class="form-select select-fleur" required>
                ${options}
            </select>

        </div>

        <div class="col-md-3">

            <label class="form-label">Quantité</label>

            <input
                type="number"
                class="form-control quantite-fleur"
                min="1"
                value="${quantite}"
                required
            >

        </div>

        <div class="col-md-2">

            <label class="form-label">Sous-total</label>

            <input
                type="text"
                class="form-control sous-total-fleur"
                value="0.00 DA"
                readonly
            >

        </div>

        <div class="col-md-2">

            <button
                type="button"
                class="btn btn-danger w-100 btnSupprimerFleur">
                Supprimer
            </button>

        </div>

    `;

    conteneur.appendChild(ligne);

    const select = ligne.querySelector(".select-fleur");

    select.value = fleurId;

    select.addEventListener("change", calculerPrix);

    ligne.querySelector(".quantite-fleur")
        .addEventListener("input", calculerPrix);

    ligne.querySelector(".btnSupprimerFleur")
        .addEventListener("click", () => {

            ligne.remove();

            calculerPrix();

        });

    calculerPrix();
}

// ======================================
// 12. CALCULER LE PRIX TOTAL
// ======================================

function calculerPrix() {

    let total = 0;

    document.querySelectorAll(".ligne-fleur").forEach(ligne => {

        const fleurId = Number(
            ligne.querySelector(".select-fleur").value
        );

        const quantite = Number(
            ligne.querySelector(".quantite-fleur").value
        );

        const fleur = fleursDisponibles.find(
            f => f.id === fleurId
        );

        let sousTotal = 0;

        if (fleur && quantite > 0) {

            sousTotal = Number(fleur.prixUnitaire) * quantite;

        }

        ligne.querySelector(".sous-total-fleur").value =
            sousTotal.toFixed(2) + " DA";

        total += sousTotal;

    });

    element("prixTotal").textContent =
        total.toFixed(2) + " DA";

    return total;
}

// ======================================
// 13. RECUPERER LA COMPOSITION
// ======================================

function recupererComposition() {

    const fleurs = [];

    document.querySelectorAll(".ligne-fleur").forEach(ligne => {

        const fleurId = Number(
            ligne.querySelector(".select-fleur").value
        );

        const nombre = Number(
            ligne.querySelector(".quantite-fleur").value
        );

        if (fleurId && nombre > 0) {

            fleurs.push({
                fleurId,
                nombre
            });

        }

    });

    return fleurs;
}

// ======================================
// 14. RECUPERER LES DONNEES DU FORMULAIRE
// ======================================

function recupererDonneesBouquet() {

    return {

        id: brouillonActuel,

        nom: element("nomBouquet").value.trim(),

        description: element("descriptionBouquet").value.trim(),

        fleurs: recupererComposition(),

        prixTotal: calculerPrix()

    };
}

// ======================================
// 15. SAUVEGARDER UN BROUILLON
// ======================================

async function sauvegarderBrouillon() {

    if (!utilisateurConnecte) {

        ouvrirConnexion();

        return;
    }

    const donnees = recupererDonneesBouquet();

    if (!donnees.nom || !donnees.description) {

        alert("Veuillez saisir le nom et la description.");

        return;
    }

    if (donnees.fleurs.length === 0) {

        alert("Ajoutez au moins un type de fleur.");

        return;
    }

    try {

        const reponse = await fetch("/api/brouillons", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(donnees)

        });

        const resultat = await reponse.json();

        if (!reponse.ok) {

            throw new Error(
                resultat.message || "Erreur de sauvegarde."
            );
        }

        brouillonActuel =
            resultat.brouillon.id;

        element("messageBouquet").innerHTML = `
            <div class="alert alert-success">
                Brouillon sauvegardé avec succès !
            </div>
        `;

        await chargerBrouillons();

        element("listeBrouillons").value = brouillonActuel;

        console.log("Brouillon sauvegardé :", resultat);

    } catch (erreur) {

        console.error(erreur);

        alert(erreur.message);
    }
}

// ======================================
// 16. CHARGER LES BROUILLONS
// ======================================

async function chargerBrouillons() {

    if (!utilisateurConnecte) return;

    try {

        const reponse = await fetch("/api/brouillons");

        if (!reponse.ok) {
            throw new Error("Impossible de charger les brouillons.");
        }

        const resultat = await reponse.json();

        const select = element("listeBrouillons");

        select.innerHTML = `
            <option value="">Nouveau bouquet</option>
        `;

        const brouillons = resultat.brouillons || [];

        brouillons.forEach(brouillon => {

            const option = document.createElement("option");

            option.value = brouillon.id;

            option.textContent =
                brouillon.donnees.nom || "Brouillon sans nom";

            select.appendChild(option);

        });

    } catch (erreur) {

        console.error("Erreur chargement brouillons :", erreur);
    }
}

// ======================================
// 17. REPRENDRE UN BROUILLON
// ======================================

async function reprendreBrouillon(id) {

    if (!id) {

        brouillonActuel = null;

        element("formAjoutBouquet").reset();

        element("listeFleursConfection").innerHTML = "";

        ajouterLigneFleur();

        return;
    }

    try {

        const reponse = await fetch(`/api/brouillons/${id}`);

        const resultat = await reponse.json();

        if (!reponse.ok) {

            throw new Error(
                resultat.message || "Impossible de récupérer le brouillon."
            );
        }

        const brouillon = resultat.brouillon;

        const donnees = brouillon.donnees;

        brouillonActuel = brouillon.id;

        element("nomBouquet").value = donnees.nom || "";

        element("descriptionBouquet").value =
            donnees.description || "";

        element("imageBouquet").value = "";

        element("listeFleursConfection").innerHTML = "";

        (donnees.fleurs || []).forEach(fleur => {

            ajouterLigneFleur(fleur.fleurId, fleur.nombre);

        });

        if (!donnees.fleurs || donnees.fleurs.length === 0) {

            ajouterLigneFleur();

        }

        calculerPrix();

        element("messageBouquet").innerHTML = `
            <div class="alert alert-info">
                Brouillon récupéré. Vous pouvez continuer la confection.
                Sélectionnez à nouveau une image si nécessaire.
            </div>
        `;

    } catch (erreur) {

        console.error(erreur);

        alert(erreur.message);
    }
}

// ======================================
// 18. FINALISER LE BOUQUET
// ======================================

async function finaliserBouquet(event) {

    event.preventDefault();

    if (!utilisateurConnecte) {

        ouvrirConnexion();

        return;
    }

    const nom = element("nomBouquet").value.trim();

    const description =
        element("descriptionBouquet").value.trim();

    const image = element("imageBouquet").files[0];

    const fleurs = recupererComposition();

    if (!nom || !description) {

        alert("Le nom et la description sont obligatoires.");

        return;
    }

    if (!image && !brouillonActuel) {

        alert("Veuillez choisir une image.");

        return;
    }

    if (!image && brouillonActuel) {

        alert("Veuillez sélectionner à nouveau l'image du bouquet.");

        return;
    }

    if (!image.type.startsWith("image/")) {

        alert("Le fichier choisi doit être une image.");

        return;
    }

    if (fleurs.length === 0) {

        alert("Ajoutez au moins une fleur.");

        return;
    }

    const formData = new FormData();

    formData.append("nom", nom);

    formData.append("description", description);

    formData.append("image", image);

    formData.append("fleurs", JSON.stringify(fleurs));

    if (brouillonActuel) {

        formData.append("brouillonId", brouillonActuel);

    }

    try {

        const reponse = await fetch("/api/bouquets", {

            method: "POST",

            body: formData

        });

        const resultat = await reponse.json();

        if (!reponse.ok) {

            throw new Error(
                resultat.message || "Erreur lors de la finalisation."
            );
        }

        element("messageBouquet").innerHTML = `
            <div class="alert alert-success">
                Bouquet finalisé avec succès !
            </div>
        `;

        alert("Le bouquet a été ajouté avec succès !");

        brouillonActuel = null;

        element("formAjoutBouquet").reset();

        element("listeFleursConfection").innerHTML = "";

        ajouterLigneFleur();

        await chargerBouquets();

        await chargerBrouillons();

    } catch (erreur) {

        console.error("Erreur finalisation :", erreur);

        alert(erreur.message);
    }
}

// ======================================
// 19. ANNULER LA CONFECTION
// ======================================

function annulerConfection() {

    element("formulaireBouquet").classList.add("d-none");

    element("formAjoutBouquet").reset();

    element("listeFleursConfection").innerHTML = "";

    element("messageBouquet").innerHTML = "";

    brouillonActuel = null;
}

// ======================================
// 20. INITIALISATION
// ======================================

document.addEventListener("DOMContentLoaded", async () => {

    console.log("Page HTML chargée !");

    // Mettre à jour le menu Mon Compte
    afficherMenuCompte();

    // Charger les bouquets pour tous les visiteurs
    await chargerBouquets();

    // Vérifier si un employé est déjà connecté
    await verifierSession();

    // Bouton Ajouter un bouquet
    element("btnAfficherFormulaire")
        .addEventListener("click", async () => {

            if (!utilisateurConnecte) {

                ouvrirConnexion();

                return;
            }

            await chargerFleurs();

            await chargerBrouillons();

            element("formulaireBouquet").classList.remove("d-none");

        });

    // Connexion
    element("formConnexion")
        .addEventListener("submit", connecterEmploye);

    // Déconnexion
    element("btnDeconnexion")
        .addEventListener("click", deconnecterEmploye);

    // Ajouter une ligne de fleur
    element("btnAjouterFleur")
        .addEventListener("click", () => {

            ajouterLigneFleur();

        });

    // Sauvegarder un brouillon
    element("btnSauvegarderBrouillon")
        .addEventListener("click", sauvegarderBrouillon);

    // Finaliser le bouquet
    element("formAjoutBouquet")
        .addEventListener("submit", finaliserBouquet);

    // Reprendre un brouillon
    element("listeBrouillons")
        .addEventListener("change", event => {

            reprendreBrouillon(event.target.value);

        });

    // Annuler
    element("btnAnnuler")
        .addEventListener("click", annulerConfection);

});
