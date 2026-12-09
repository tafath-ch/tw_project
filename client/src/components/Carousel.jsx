import React from "react";

const slides = [
    {
        src: "/assets/images/roses.jpg",
        alt: "Bouquet de roses",
        title: "Roses rouges",
        text: "Exprimez votre amour avec un bouquet élégant."
    },
    {
        src: "/assets/images/tulipes.jpg",
        alt: "Bouquet de tulipes",
        title: "Tulipes de saison",
        text: "De la fraîcheur et de la couleur."
    },
    {
        src: "/assets/images/mixte.jpg",
        alt: "Bouquet multicolore",
        title: "Bouquet multicolore",
        text: "Un mélange de fleurs pour toutes les occasions."
    },
    {
        src: "/assets/images/blanc.jpg",
        alt: "Bouquet blanc",
        title: "Élégance blanche",
        text: "Un bouquet raffiné."
    }
];

export default function Carousel() {
    return (
        <header id="accueil">
            <div id="carouselBouquets" className="carousel slide" data-bs-ride="carousel">
                <div className="carousel-indicators">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            data-bs-target="#carouselBouquets"
                            data-bs-slide-to={index}
                            className={index === 0 ? "active" : ""}
                        ></button>
                    ))}
                </div>

                <div className="carousel-inner">
                    {slides.map((slide, index) => (
                        <div
                            key={slide.src}
                            className={`carousel-item ${index === 0 ? "active" : ""}`}
                        >
                            <img src={slide.src} className="d-block w-100" alt={slide.alt} />
                            <div className="carousel-caption">
                                <h2>{slide.title}</h2>
                                <p>{slide.text}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    className="carousel-control-prev"
                    type="button"
                    data-bs-target="#carouselBouquets"
                    data-bs-slide="prev"
                >
                    <span className="carousel-control-prev-icon"></span>
                </button>

                <button
                    className="carousel-control-next"
                    type="button"
                    data-bs-target="#carouselBouquets"
                    data-bs-slide="next"
                >
                    <span className="carousel-control-next-icon"></span>
                </button>
            </div>
        </header>
    );
}
