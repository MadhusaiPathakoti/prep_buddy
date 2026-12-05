/** Anchor id for a heading, so the page's "On this page" chips can scroll to it. */
export const headingId = (text: string): string => 'h-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
