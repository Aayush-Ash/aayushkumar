/** Name and describe the page for the tab, search engines and screen readers. */
export function describe(title: string, text: string) {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', text);
}
