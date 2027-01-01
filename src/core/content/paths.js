/** Whether a package-relative path stays within the package after URL decoding. */
export function isSafeRelativePath(path) {
  if (typeof path !== 'string' || !path || /[\\?#\u0000-\u0020\u007f]/u.test(path)) return false;
  return path.split('/').every((part) => {
    if (!part) return false;
    try {
      const decoded = decodeURIComponent(part);
      return decoded !== '.' && decoded !== '..' && !/[\/\\:?#%\u0000-\u001f\u007f]/u.test(decoded);
    } catch {
      return false;
    }
  });
}
