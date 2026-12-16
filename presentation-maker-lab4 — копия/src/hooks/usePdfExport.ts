
import { useCallback, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { Presentation } from '../types/presentation.js';

function usePdfExport() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = document.createElement('div');

    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.width = '1200px';
    container.style.height = '700px';
    container.style.overflow = 'hidden';

    document.body.appendChild(container);
    containerRef.current = container;

    return () => {
      container.remove();
      containerRef.current = null;
    };
  }, []);

  const exportToPdf = useCallback(async (presentation: Presentation) => {
    const container = containerRef.current;

    if (!container) return;

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: [600, 350],
    });

    for (let i = 0; i < presentation.slides.length; i++) {
      const slide = presentation.slides[i];

      if (!slide) continue;

      container.innerHTML = '';

      const slideElement = document.createElement('div');

      slideElement.style.position = 'relative';
      slideElement.style.width = '1200px';
      slideElement.style.height = '700px';
      slideElement.style.overflow = 'hidden';
      slideElement.style.boxSizing = 'border-box';

      if (slide.background.type === 'color') {
        slideElement.style.backgroundColor = slide.background.color;
      }

      if (slide.background.type === 'image') {
        slideElement.style.backgroundImage = `url("${slide.background.imageUrl}")`;
        slideElement.style.backgroundSize = 'cover';
        slideElement.style.backgroundPosition = 'center';
      }

      if (slide.background.type === 'gradient') {
        slideElement.style.background = `linear-gradient(${slide.background.angle}deg, ${slide.background.colors.join(', ')})`;
      }

      slide.objects.forEach((object) => {
        const objectElement = document.createElement('div');

        objectElement.style.position = 'absolute';
        objectElement.style.left = `${object.x * 2}px`;
        objectElement.style.top = `${object.y * 2}px`;
        objectElement.style.width = `${object.width * 2}px`;
        objectElement.style.height = `${object.height * 2}px`;
        objectElement.style.boxSizing = 'border-box';

        if (object.type === 'text') {
          objectElement.textContent = object.content;
          objectElement.style.fontFamily = object.fontFamily;
          objectElement.style.fontSize = `${object.fontSize * 2}px`;
          objectElement.style.color = object.fontColor;
          objectElement.style.whiteSpace = 'pre-wrap';
          objectElement.style.overflowWrap = 'break-word';
          objectElement.style.overflow = 'hidden';
        }

        if (object.type === 'image') {
          const image = document.createElement('img');

          image.src = object.imageUrl;
          image.style.width = '100%';
          image.style.height = '100%';
          image.style.objectFit = 'contain';

          objectElement.appendChild(image);
        }

        slideElement.appendChild(objectElement);
      });

      container.appendChild(slideElement);

      const images = Array.from(slideElement.querySelectorAll('img'));

      await Promise.all(
        images.map(
          (image) =>
            new Promise<void>((resolve) => {
              if (image.complete) {
                resolve();
                return;
              }

              image.onload = () => resolve();
              image.onerror = () => resolve();
            })
        )
      );

      const canvas = await html2canvas(slideElement, {
        scale: 1,
        useCORS: true,
        backgroundColor: null,
        width: 1200,
        height: 700,
      });

      const imageData = canvas.toDataURL('image/png');

      if (i > 0) {
        pdf.addPage([600, 350], 'landscape');
      }

      pdf.addImage(imageData, 'PNG', 0, 0, 600, 350);
    }

    const fileName = `${presentation.name || 'presentation'}.pdf`;
    pdf.save(fileName);
    container.innerHTML = '';
  }, []);

  return { exportToPdf };
}

export default usePdfExport;
