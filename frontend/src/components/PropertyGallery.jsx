import { useEffect, useState } from 'react';
import { Images, X, ChevronLeft, ChevronRight } from 'lucide-react';
import './PropertyGallery.css';

function PropertyGallery({ images, title }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const isOpen = lightboxIndex !== null;
  const mainImage = images[0];
  const sideImages = images.slice(1, 5);

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const showPrev = () => {
    setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const showNext = () => {
    setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  return (
    <>
      <div className="gallery">
        <div className="gallery__grid">
          <button
            type="button"
            className="gallery__main"
            onClick={() => openLightbox(0)}
            aria-label={`View main photo of ${title}`}
          >
            <img src={mainImage} alt={`${title} — primary view`} />
          </button>

          <div className="gallery__thumbs">
            {sideImages.map((imgSrc, idx) => (
              <button
                key={`${imgSrc}-${idx}`}
                type="button"
                className="gallery__thumb"
                onClick={() => openLightbox(idx + 1)}
                aria-label={`View photo ${idx + 2} of ${title}`}
              >
                <img src={imgSrc} alt={`${title} — view ${idx + 2}`} />
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="gallery__view-all"
          onClick={() => openLightbox(0)}
        >
          <Images size={17} aria-hidden="true" />
          <span>View All Photos ({images.length})</span>
        </button>
      </div>

      {/* Fullscreen Lightbox */}
      {isOpen && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          onClick={closeLightbox}
        >
          <div
            className="lightbox__topbar"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="lightbox__counter">
              {lightboxIndex + 1} / {images.length}
            </span>
            <h2 className="lightbox__title">{title}</h2>
            <button
              type="button"
              className="lightbox__close"
              onClick={closeLightbox}
              aria-label="Close photo gallery"
            >
              <X size={22} />
            </button>
          </div>

          <div
            className="lightbox__stage"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox__nav lightbox__nav--prev"
              onClick={showPrev}
              aria-label="Previous photo"
            >
              <ChevronLeft size={26} />
            </button>

            <div className="lightbox__image-wrap">
              <img
                src={images[lightboxIndex]}
                alt={`${title} — photo ${lightboxIndex + 1}`}
                className="lightbox__image"
              />
            </div>

            <button
              type="button"
              className="lightbox__nav lightbox__nav--next"
              onClick={showNext}
              aria-label="Next photo"
            >
              <ChevronRight size={26} />
            </button>
          </div>

          <div
            className="lightbox__strip"
            onClick={(e) => e.stopPropagation()}
          >
            {images.map((imgSrc, idx) => (
              <button
                key={`strip-${idx}`}
                type="button"
                className={`lightbox__strip-item ${
                  idx === lightboxIndex ? 'lightbox__strip-item--active' : ''
                }`}
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Jump to photo ${idx + 1}`}
              >
                <img src={imgSrc} alt="" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default PropertyGallery;
