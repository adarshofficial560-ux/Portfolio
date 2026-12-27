// Sleek angular interlocking AK monogram (70x31 viewBox) with clean non-overlapping polygons for Three.js SVGLoader extrusion
export const AK_LOGO_SVG = `<svg width="70" height="31" viewBox="0 0 70 31" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0 31L13.5 0H21.5L35 31H26.4L17.5 9.2L8.6 31H0Z" fill="white"/>
<path d="M11.8 20.5H23.2L25.4 26H9.6L11.8 20.5Z" fill="white"/>
<path d="M38.5 0H46.2V31H38.5V0Z" fill="white"/>
<path d="M48.5 14.8L61.2 0H70L56.2 15.4L70 31H60.8L48.5 16.2V14.8Z" fill="white"/>
</svg>`;

export const AK_LOGO_DATA_URI = `data:image/svg+xml,${encodeURIComponent(AK_LOGO_SVG)}`;
