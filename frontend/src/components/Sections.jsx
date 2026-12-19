import React from "react";

export default function Sections({ commandeContent }) {
    return (
        <>
            <section id="commande" className="container my-5">
                {commandeContent || (
                    <div className="p-4 bg-light rounded">
                        <h2>Commander un bouquet</h2>
                        <p>
                            Choisissez votre bouquet préféré et contactez-nous
                            pour préparer votre commande.
                        </p>
                        <a href="#contact" className="btn btn-primary">
                            Nous contacter pour commander
                        </a>
                    </div>
                )}
            </section>

            <section id="conseils" className="container my-5">
                <h2>Conseils floraux</h2>
                <p>
                    Pour conserver vos fleurs plus longtemps, placez-les dans un vase
                    propre, changez régulièrement l'eau et coupez légèrement les tiges.
                </p>
            </section>

            <section id="apropos" className="container my-5">
                <div className="p-5 bg-light rounded">
                    <h2>À propos de FleurExpress</h2>
                    <p className="lead">Des fleurs pour chaque moment de la vie.</p>
                    <p>
                        Bienvenue chez FleurExpress, votre boutique de bouquets
                        de fleurs pour toutes les occasions.
                    </p>
                    <a href="#contact" className="btn btn-primary btn-lg">
                        Nous contacter
                    </a>
                </div>
            </section>

            <footer id="contact" className="alert alert-primary text-center rounded-0 mb-0 mt-5">
                <div className="container">
                    <h5>FleurExpress</h5>
                    <p>
                        Nous vous accompagnons pour offrir des fleurs
                        à ceux que vous aimez.
                    </p>
                    <hr />
                    <p className="mb-0">&copy; 2026 FleurExpress. Tous droits réservés.</p>
                </div>
            </footer>
        </>
    );
}
