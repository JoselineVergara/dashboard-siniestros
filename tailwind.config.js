/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        principal: '#023059',    // Azul oscuro corporativo
        secundario: '#16CAF2',   // Celeste vibrante
        // Nota: El blanco (#FFFFFF) no necesitas agregarlo porque Tailwind ya lo trae por defecto como 'white'
      }
    },
  },
  plugins: [],
}