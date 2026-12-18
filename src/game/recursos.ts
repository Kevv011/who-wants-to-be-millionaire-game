/** Ruta a un archivo de public/resources, respetando la base de Vite. */
export const recurso = (ruta: string) => `${import.meta.env.BASE_URL}resources/${ruta}`

export const IMAGENES = {
  fondo: recurso('images/background.webp'),
  logoJuego: recurso('images/millonaire-logo.webp'),
  logoMinec: recurso('images/minec-logo.png'),
}

export const VIDEOS = {
  hero: recurso('videos/hero.mp4'),
}
