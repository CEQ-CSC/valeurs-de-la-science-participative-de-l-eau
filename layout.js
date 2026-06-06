import './globals.css';

export const metadata = {
  title: "Évaluateur d'Impact SPE-Eau — Collectif Eau Québec",
  description:
    "Outil multidimensionnel d'évaluation de la valeur économique, scientifique, sociale et politique des projets de science participative de l'eau au Québec.",
  keywords: ['science participative', 'eau', 'Québec', 'OBV', 'CEQ', 'évaluation impact', 'bénévolat'],
  authors: [{ name: 'Collectif Eau Québec (CEQ)' }],
  openGraph: {
    title: "Évaluateur d'Impact SPE-Eau",
    description: "Démontrez la valeur de votre projet de surveillance citoyenne de l'eau au Québec.",
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        {/* Prédilection et mise en cache des polices Google : Syne (titres d'impact) + DM Sans (lecture fluide) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-slate-50 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
