const PRODUCT_IMAGE_DIR = "/product-image";

/** Central placeholder for products without a `product_images` record. */
export const PRODUCT_IMAGE_PLACEHOLDER = `${PRODUCT_IMAGE_DIR}/nopic.png`;

/**
 * Single point where `product_images.image_name` becomes a browsable URL.
 * Images are static assets shipped under `public/product-image/`.
 * Components must never compose this URL themselves.
 */
export function resolveProductImageUrl(imageName: string | null | undefined): string {
  if (!imageName) return PRODUCT_IMAGE_PLACEHOLDER;

  return `${PRODUCT_IMAGE_DIR}/${encodeURIComponent(imageName)}`;
}
