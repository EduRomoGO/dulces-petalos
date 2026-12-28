const FILE_NAME = /^[\w-]+(\.[\w-]+)*\.\w+$/;
const FOLDER = "/images/";

export function isImageFileName(fileName: string): boolean {
  return FILE_NAME.test(fileName);
}

/** Tells whether src/app/images can serve the photo of this path. */
export function isImagePath(path: string): boolean {
  return path.startsWith(FOLDER) && isImageFileName(path.slice(FOLDER.length));
}
