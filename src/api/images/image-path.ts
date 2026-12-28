const FILE_NAME = /^[\w-]+(\.[\w-]+)*\.\w+$/;
const FOLDER = "/images/";

export function isImageFileName(fileName: string): boolean {
  return FILE_NAME.test(fileName);
}

/** The photo route answers 404 to this path without calling the API. */
export const UNAVAILABLE_IMAGE_PATH = "/images/unavailable";

/** Tells whether src/app/images can serve the photo of this path. */
export function isImagePath(path: string): boolean {
  return path.startsWith(FOLDER) && isImageFileName(path.slice(FOLDER.length));
}
