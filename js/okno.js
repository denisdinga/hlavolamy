/** Viditeľná výška okna. Samotné innerHeight nestačí: keď je niečo na okamih širšie než telefón (bludisko pred
 *  prispôsobením), prehliadač stránku oddiali a nahlási viac, než naozaj vidno. */
export const vyskaOkna = () => Math.round(window.visualViewport ? window.visualViewport.height * window.visualViewport.scale : window.innerHeight);
