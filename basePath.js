/*
 * The folder the site is served from, e.g. '/react-ar' (GitHub Pages) or ''.
 * Set with the BASE_PATH environment variable.
 */
exports.basePath = (process.env.BASE_PATH ?? '/react-ar').replace(/\/+$/, '');
