import { existsSync } from 'node:fs';
import type { RiveMediaOptions } from '../types/riveMedia';

// Paths are relative to public/. Add artboard, animation, or stateMachine names
// here when the exports are ready. Missing files retain the existing artwork.
const carouselFiles: RiveMediaOptions[] = Array.from({ length: 9 }, (_, index) => ({
  src: `conexus/carousel-${index + 1}.riv`,
  fit: 'contain', playback: 'file', reducedMotionTime: 0,
}));
const graphicFiles: Record<'workflow' | 'system' | 'research' | 'product' | 'future', RiveMediaOptions> = {
  workflow: { src: 'conexus/workflow.riv', label: 'Design file organization and connections between features.' },
  system: { src: 'conexus/system.riv', label: 'Design system components and their relationship to the product.' },
  research: { src: 'conexus/research.riv', label: 'Account organization alternatives explored during research.' },
  product: { src: 'conexus/product.riv', label: 'A digital banking workflow and its next steps.' },
  future: { src: 'conexus/future.riv', label: 'Future concepts and opportunities for digital banking.' },
};
function available(media: RiveMediaOptions): RiveMediaOptions | undefined {
  const path = media.src.replace(/^\//, '');
  if (!existsSync(`public/${path}`)) return undefined;
  return { fit: 'contain', playback: 'file', reducedMotionTime: 0, ...media, src: `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}` };
}
export const carouselMedia = carouselFiles.map(available);
export const storyMedia = {
  workflow: available(graphicFiles.workflow), system: available(graphicFiles.system),
  research: available(graphicFiles.research), product: available(graphicFiles.product), future: available(graphicFiles.future),
};
