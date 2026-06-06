# 🌊 Évaluateur d'Impact SPE-Eau — Collectif Eau Québec

Outil web interactif d'évaluation multidimensionnelle de la valeur des projets de science participative de l'eau (SPE-Eau) au Québec. Inspiré du [Water Rangers Business Case Toolkit](https://businesscase.waterrangers.com/).

---

## 📐 Architecture des fichiers

```
valeur-spe-eau/
├── src/
│   ├── app/
│   │   ├── layout.js        ← Layout racine (métadonnées, polices)
│   │   ├── page.js          ← Interface principale (SPA complète)
│   │   └── globals.css      ← Styles globaux + reset impression
│   └── utils/
│       └── calculs.js       ← Moteur de calcul (4 dimensions)
├── package.json
├── next.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## 🚀 Déploiement sur Vercel — Guide étape par étape

### Étape 1 — Créer le projet Next.js local

```bash
# Créer un nouveau projet Next.js
npx create-next-app@latest valeur-spe-eau --app --no-typescript --no-src-dir --no-import-alias
cd valeur-spe-eau
```

### Étape 2 — Installer les dépendances

```bash
npm install recharts lucide-react
```

### Étape 3 — Remplacer les fichiers

Copiez les fichiers fournis dans les emplacements suivants :

| Fichier source | Destination dans le projet |
|---------------|---------------------------|
| `calculs.js`  | `src/utils/calculs.js` (créer le dossier) |
| `page.js`     | `src/app/page.js` (remplacer) |
| `layout.js`   | `src/app/layout.js` (remplacer) |
| `globals.css` | `src/app/globals.css` (remplacer) |
| `tailwind.config.js` | `tailwind.config.js` (remplacer) |
| `next.config.js` | `next.config.js` (remplacer) |

```bash
# Créer le dossier utils
mkdir -p src/utils
```

### Étape 4 — Tester localement

```bash
npm run dev
# Ouvrir http://localhost:3000
```

### Étape 5 — Initialiser Git

```bash
git init
git add .
git commit -m "feat: Évaluateur d'impact SPE-Eau CEQ v1.0"
```

### Étape 6 — Créer le dépôt GitHub

```bash
# Sur github.com → New repository → "valeur-spe-eau" (privé ou public)
git remote add origin https://github.com/VOTRE_USERNAME/valeur-spe-eau.git
git branch -M main
git push -u origin main
```

### Étape 7 — Déployer sur Vercel

1. Aller sur [vercel.com](https://vercel.com) → **Add New Project**
2. Sélectionner le dépôt GitHub `valeur-spe-eau`
3. Vercel détecte automatiquement Next.js — cliquer **Deploy**
4. En ~90 secondes, votre URL est disponible : `https://valeur-spe-eau.vercel.app`

> **Domaine personnalisé** : Dans Vercel → Settings → Domains → Ajouter `outils.ceq.ca` (ou autre)

---

## 🔄 Mises à jour continues

```bash
# Modifier les fichiers → pousser → Vercel redéploie automatiquement
git add .
git commit -m "feat: mise à jour taux de référence 2025"
git push
```

---

## 📊 Les 4 dimensions d'évaluation

| Dimension | Méthode | Indicateur clé |
|-----------|---------|----------------|
| **Économique** | Équivalent salarial + coût évité | ROI, ratio bénéfice-coût, levier |
| **Scientifique** | Coût de remplacement institutionnel | Valeur données, score qualité |
| **Sociale** | Score composite Likert + rétention | Score social, efficacité citoyenne |
| **Politique** | Score d'influence pondéré | Décisions influencées, partenariats |

---

## 🎨 Palette CEQ

| Couleur | Hex | Usage |
|---------|-----|-------|
| Marine | `#0E3A5D` | Titres, fond header |
| Teal | `#1DB7AE` | Accent principal, sliders |
| Vert | `#2E8B57` | Dimension sociale |
| Vert clair | `#4A9D7F` | Dimension scientifique |
| Bleu ciel | `#4A90C4` | Dimension économique |
| Or | `#C9A227` | Indicateurs premium |

---

## 📋 Taux de référence (Québec 2024)

- **Bénévolat** : 25 $/h (technicien environnement, Statistique Canada)
- **Sortie terrain professionnelle** : 150 $ (transport + temps, MELCCFP)
- **Paramètre laboratoire** : 45 $ (labo accrédité, liste MELCCFP)
- **Observation valide** : 45 $ (coût institutionnel de remplacement)
- **ETP gouvernemental** : 85 000 $/an (poste technicien MELCCFP)

---

## 📚 Références méthodologiques

- Collectif Eau Québec — Cadre de valeur SPE-Eau
- Water Rangers Business Case Toolkit (businesscase.waterrangers.com)
- Bonney et al. (2014) — valeur scientifique de la science citoyenne
- Shirk et al. (2012) — typologies et impacts de la participation citoyenne
- Stratégie québécoise de l'eau 2018-2030 (SQE)
- Principes FAIR (Findable, Accessible, Interoperable, Reusable)

---

Développé pour le **Collectif Eau Québec (CEQ)** · G3E · 2026
