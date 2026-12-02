export function getDropboxPathFromUrl(url: string) {
    const clean = url.split("?")[0];


    const parts = clean.split("/uploads/");

    if (parts.length < 2) return null;

    return `/uploads/${parts[1]}`;
}