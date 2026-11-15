/**
 * A preview SVG as an image source, so an `<img>` can show a card the server
 * rendered without saving it. Used by the card preview panel.
 */
export function svgToDataUrl(svg: string): string {
  // The markup is escaped so any character in the card's text survives the URL.
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
