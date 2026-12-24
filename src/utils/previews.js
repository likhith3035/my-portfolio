export function previewProps(src, sizes) {
  if (!import.meta.env.PROD || !src || src.endsWith('.svg')) return {}
  const path = '/previews/' + src.split('/').pop()
  return { srcSet: path + '-400.webp 400w, ' + path + '-800.webp 800w', sizes }
}
