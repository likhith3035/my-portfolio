export const isPaperUrl = () => {
  if (typeof window === 'undefined') return false;
  try {
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    return (
      path === '/paper' ||
      path === '/papertheme' ||
      hash === '#paper' ||
      hash === '#papertheme' ||
      params.has('paper') ||
      params.has('papertheme') ||
      params.get('theme')?.toLowerCase() === 'paper' ||
      params.get('view')?.toLowerCase() === 'paper'
    );
  } catch {
    return false;
  }
};
