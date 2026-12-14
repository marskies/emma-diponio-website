// Share image for the blog home and the series pages.
import { renderShareImage, OG_SIZE } from '@/lib/ogImage';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Articles by Dr. Emma DiPonio, MD';

export default async function Image() {
  return renderShareImage({ eyebrow: 'Articles', title: 'Imaging and longevity medicine, explained by a radiologist.' });
}
