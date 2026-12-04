'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

function ArrowIcon({ chevron = false }: { chevron?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={chevron ? 'm9 5 7 7-7 7' : 'M5 12h14m-6-6 6 6-6 6'}
        stroke="currentColor"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export default function IconPropertiesCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const [pageOffsets, setPageOffsets] = useState([0]);
  const [activePage, setActivePage] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let offsets = [0];
    const updateActivePage = () => {
      const closest = offsets.reduce(
        (nearest, offset, index) =>
          Math.abs(track.scrollLeft - offset) < Math.abs(track.scrollLeft - offsets[nearest])
            ? index
            : nearest,
        0
      );
      setActivePage(closest);
    };

    const measure = () => {
      const cards = Array.from(track.querySelectorAll<HTMLElement>(':scope > .icon-properties-card'));
      const firstCard = cards[0];
      offsets = [0];

      if (firstCard) {
        const gap = parseFloat(getComputedStyle(track).columnGap);
        const cardsPerPage = Math.max(
          1,
          Math.floor((track.clientWidth + gap) / (firstCard.offsetWidth + gap))
        );
        const maxScroll = track.scrollWidth - track.clientWidth;

        for (let index = cardsPerPage; index < cards.length; index += cardsPerPage) {
          const offset = Math.min(cards[index].offsetLeft - firstCard.offsetLeft, maxScroll);
          if (offset > offsets[offsets.length - 1]) offsets.push(offset);
        }
      }

      setPageOffsets(offsets);
      updateActivePage();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    for (const card of track.children) observer.observe(card);
    track.addEventListener('scroll', updateActivePage, { passive: true });

    return () => {
      observer.disconnect();
      track.removeEventListener('scroll', updateActivePage);
    };
  }, [children]);

  const goToPage = (index: number) => {
    trackRef.current?.scrollTo({ left: pageOffsets[index] });
  };
  const isFirstPage = activePage === 0;
  const isLastPage = activePage === pageOffsets.length - 1;

  return (
    <div
      className="icon-properties-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Icon properties"
    >
      <div className="icon-properties-carousel__viewport">
        <div
          className="icon-properties-carousel__track"
          id={trackId}
          ref={trackRef}
          tabIndex={0}
          aria-label="Property cards"
        >
          {children}
        </div>
        <button
          type="button"
          className="icon-properties-carousel__side-arrow icon-properties-carousel__arrow--previous"
          aria-label="Previous cards"
          aria-controls={trackId}
          disabled={isFirstPage}
          onClick={() => goToPage(activePage - 1)}
        >
          <ArrowIcon />
        </button>
        <button
          type="button"
          className="icon-properties-carousel__side-arrow icon-properties-carousel__arrow--next"
          aria-label="Next cards"
          aria-controls={trackId}
          disabled={isLastPage}
          onClick={() => goToPage(activePage + 1)}
        >
          <ArrowIcon />
        </button>
      </div>
      {pageOffsets.length > 1 && (
        <div className="icon-properties-carousel__pagination" role="group" aria-label="Carousel pages">
          <button
            type="button"
            className="icon-properties-carousel__page-arrow icon-properties-carousel__arrow--previous"
            aria-label="Previous page"
            aria-controls={trackId}
            disabled={isFirstPage}
            onClick={() => goToPage(activePage - 1)}
          >
            <ArrowIcon chevron />
          </button>
          {pageOffsets.map((offset, index) => (
            <button
              type="button"
              className="icon-properties-carousel__dot"
              key={offset}
              aria-label={`Go to page ${index + 1}`}
              aria-controls={trackId}
              aria-current={activePage === index ? 'page' : undefined}
              onClick={() => goToPage(index)}
            />
          ))}
          <button
            type="button"
            className="icon-properties-carousel__page-arrow icon-properties-carousel__arrow--next"
            aria-label="Next page"
            aria-controls={trackId}
            disabled={isLastPage}
            onClick={() => goToPage(activePage + 1)}
          >
            <ArrowIcon chevron />
          </button>
        </div>
      )}
      <span className="visually-hidden" aria-live="polite" aria-atomic="true">
        Page {activePage + 1} of {pageOffsets.length}
      </span>
    </div>
  );
}
