const FILE_NAME = /^[\w-]+(\.[\w-]+)*\.\w+$/;
const FOLDER = "/images/";
/** The photo route answers 404 to this path without calling the API. */
const UNAVAILABLE_IMAGE_PATH = "/images/unavailable";

export function isImageFileName(fileName: string): boolean {
  return FILE_NAME.test(fileName);
}

/**
 * The browser rejects the certificate of the API, so the application serves
 * each image from the same path. See src/app/images.
 */
export function readImagePath(productId: string, imgUrl: string): string {
  const path = new URL(imgUrl).pathname;
  if (path.startsWith(FOLDER) && isImageFileName(path.slice(FOLDER.length))) {
    return path;
  }

  console.error("The application cannot serve the photo of a product", {
    id: productId,
    imgUrl,
  });
  // The rejected path could lead the browser to another site.
  return UNAVAILABLE_IMAGE_PATH;
}
