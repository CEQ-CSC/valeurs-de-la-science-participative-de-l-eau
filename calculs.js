/**
 * calculs.js — Moteur de calcul de la valeur des projets de science participative de l'eau
 * Collectif Eau Québec (CEQ) — 2026
 *
 * Couvre les 4 dimensions de valeur :
 *   1. Valeur économique (bénévolat, coûts évités, ROI)
 *   2. Valeur scientifique (observations, couverture, densité)
 *   3. Valeur sociale et éducative (participants, formation, rétention)
 *   4. Valeur politique et institutionnelle (influence, partenariats)
 *
 * Sources des taux de référence :
 *   - Statistique Canada / MELCCFP (taux bénévolat sectoriel environnement Québec 2024)
 *   - Water Rangers Business Case Toolkit
 *   - Protocoles CEQ : RSVL, SurVol Benthos
 */

// ─────────────────────────────────────────────
// CONSTANTES DE RÉFÉRENCE (contexte québécois)
// ─────────────────────────────────────────────
export const TAUX_REFERENCE = {
  // Taux horaire équivalent bénévole — technicien environnement, Québec 2024
  benevoleHoraire: 25,

  // Coût d'une sortie terrain avec consultant/technicien professionnel (transport + temps)
  sortieProfessionnelle: 150,

  // Coût moyen d'un paramètre en laboratoire commercial accrédité (MDDELCC list)
  parametreLaboratoire: 45,

  // Valeur unitaire d'une observation valide intégrée à une base de données publique
  observationUnitaire: 45,

  // Coût annuel estimé d'un poste équivalent gouvernemental pour même couverture
  coutEquivalentGouvernemental: 85000,
};

// ─────────────────────────────────────────────
// VALEURS PAR DÉFAUT — Exemple projet type CEQ
// ─────────────────────────────────────────────
export const VALEURS_DEFAUT = {
  // A — Capital humain (bénévolat)
  nombreBenevoles: 30,
  heuresParBenevole: 12,
  tauxHoraireBenevole: TAUX_REFERENCE.benevoleHoraire,

  // B — Coûts évités
  nombreSorties: 40,
  coutSortieProfessionnelle: TAUX_REFERENCE.sortieProfessionnelle,
  nombreParametres: 6,
  coutParametreLabo: TAUX_REFERENCE.parametreLaboratoire,

  // C — Investissements (coûts de fonctionnement)
  coutEquipement: 3000,
  coutCoordination: 12000,
  subventionRecue: 20000,

  // D — Valeur scientifique
  nombreObservationsValides: 1200,
  pourcentageZonesNonCouvertes: 65,
  tauxConformiteProtocoles: 88,
  nombrePublications: 2,

  // E — Valeur sociale et éducative
  nombreParticipants: 45,
  heuresFormation: 16,
  tauxRetentionSaison: 72,
  scoreEfficaciteCitoyenne: 3.8, // sur 5
  diversiteAge: 4, // sur 5 (groupes d'âge représentés)

  // F — Valeur politique et institutionnelle
  nombreReferencesOfficielle: 3,
  nombreDecisionsInfluencees: 1,
  nombrePartenariatsFormels: 4,
  nombreArticlesMedias: 6,
  nombreInstancesGouvernance: 2,
};

// ─────────────────────────────────────────────
// DIMENSION 1 — VALEUR ÉCONOMIQUE
// ─────────────────────────────────────────────

/**
 * Calcule la valeur équivalente du temps bénévole (méthode salariale)
 */
export function calculerValeurBenevole({ nombreBenevoles, heuresParBenevole, tauxHoraireBenevole }) {
  return nombreBenevoles * heuresParBenevole * tauxHoraireBenevole;
}

/**
 * Calcule les coûts de terrain évités
 */
export function calculerCoutTerrainEvite({ nombreSorties, coutSortieProfessionnelle }) {
  return nombreSorties * coutSortieProfessionnelle;
}

/**
 * Calcule les coûts de laboratoire évités
 */
export function calculerCoutLaboEvite({ nombreSorties, nombreParametres, coutParametreLabo }) {
  return nombreSorties * nombreParametres * coutParametreLabo;
}

/**
 * Calcule les coûts totaux de fonctionnement (investissements)
 */
export function calculerCoutsFonctionnement({ coutEquipement, coutCoordination }) {
  return coutEquipement + coutCoordination;
}

/**
 * Calcule la valeur économique complète
 */
export function calculerValeurEconomique(inputs) {
  const valeurBenevole = calculerValeurBenevole(inputs);
  const coutTerrainEvite = calculerCoutTerrainEvite(inputs);
  const coutLaboEvite = calculerCoutLaboEvite(inputs);
  const valeurBruteTotale = valeurBenevole + coutTerrainEvite + coutLaboEvite;

  const coutsFonctionnement = calculerCoutsFonctionnement(inputs);

  // ROI = (Valeur générée - Coûts) / Coûts × 100
  const roi = coutsFonctionnement > 0
    ? ((valeurBruteTotale - coutsFonctionnement) / coutsFonctionnement) * 100
    : 0;

  // Ratio bénéfice-coût
  const ratioBeneficeCout = coutsFonctionnement > 0
    ? valeurBruteTotale / coutsFonctionnement
    : 0;

  // Levier de financement (sur subvention reçue seulement)
  const levierFinancement = inputs.subventionRecue > 0
    ? valeurBruteTotale / inputs.subventionRecue
    : 0;

  return {
    valeurBenevole,
    coutTerrainEvite,
    coutLaboEvite,
    valeurBruteTotale,
    coutsFonctionnement,
    roi,
    ratioBeneficeCout,
    levierFinancement,
    // Répartition pour le graphique (en %)
    repartition: [
      { nom: 'Bénévolat', valeur: valeurBenevole, couleur: '#1DB7AE' },
      { nom: 'Terrain évité', valeur: coutTerrainEvite, couleur: '#0E3A5D' },
      { nom: 'Labo évité', valeur: coutLaboEvite, couleur: '#4A9D7F' },
    ],
  };
}

// ─────────────────────────────────────────────
// DIMENSION 2 — VALEUR SCIENTIFIQUE
// ─────────────────────────────────────────────

/**
 * Calcule la valeur des données produites (coût de remplacement institutionnel)
 */
export function calculerValeurDonnees({ nombreObservationsValides }) {
  return nombreObservationsValides * TAUX_REFERENCE.observationUnitaire;
}

/**
 * Score composite de qualité scientifique (0–100)
 * Agrège couverture spatiale, conformité protocoles, intégration bases de données
 */
export function calculerScoreScientifique({
  pourcentageZonesNonCouvertes,
  tauxConformiteProtocoles,
  nombrePublications,
  nombreObservationsValides,
}) {
  // Score pondéré sur 100
  const scoreCouverture = Math.min(pourcentageZonesNonCouvertes, 100) * 0.35;
  const scoreConformite = Math.min(tauxConformiteProtocoles, 100) * 0.40;
  const scorePublications = Math.min(nombrePublications * 10, 25) * 0.15;
  const scoreVolume = Math.min((nombreObservationsValides / 2000) * 100, 100) * 0.10;

  return Math.round(scoreCouverture + scoreConformite + scorePublications + scoreVolume);
}

export function calculerValeurScientifique(inputs) {
  const valeurDonnees = calculerValeurDonnees(inputs);
  const scoreScientifique = calculerScoreScientifique(inputs);

  return {
    valeurDonnees,
    scoreScientifique,
    nombreObservationsValides: inputs.nombreObservationsValides,
    tauxConformiteProtocoles: inputs.tauxConformiteProtocoles,
    pourcentageZonesNonCouvertes: inputs.pourcentageZonesNonCouvertes,
    // Indicateurs narratifs
    densiteHebdomadaire: Math.round(inputs.nombreObservationsValides / 52),
    equivalentETPGouvernemental: (valeurDonnees / TAUX_REFERENCE.coutEquivalentGouvernemental).toFixed(2),
  };
}

// ─────────────────────────────────────────────
// DIMENSION 3 — VALEUR SOCIALE ET ÉDUCATIVE
// ─────────────────────────────────────────────

/**
 * Score d'impact social composite (0–100)
 */
export function calculerScoreSocial({
  tauxRetentionSaison,
  scoreEfficaciteCitoyenne,
  diversiteAge,
  heuresFormation,
  nombreParticipants,
}) {
  const scoreRetention = Math.min(tauxRetentionSaison, 100) * 0.30;
  const scoreEfficacite = (scoreEfficaciteCitoyenne / 5) * 100 * 0.25;
  const scoreDiversite = (diversiteAge / 5) * 100 * 0.20;
  const scoreFormation = Math.min((heuresFormation / 30) * 100, 100) * 0.15;
  const scorePortee = Math.min((nombreParticipants / 100) * 100, 100) * 0.10;

  return Math.round(scoreRetention + scoreEfficacite + scoreDiversite + scoreFormation + scorePortee);
}

/**
 * Valeur monétaire des heures de formation dispensées
 */
export function calculerValeurFormation({ heuresFormation, nombreParticipants, tauxHoraireBenevole }) {
  // Coût de remplacement par un formateur professionnel (taux × 2)
  return heuresFormation * nombreParticipants * (tauxHoraireBenevole * 0.5);
}

export function calculerValeurSociale(inputs) {
  const scoreSocial = calculerScoreSocial(inputs);
  const valeurFormation = calculerValeurFormation(inputs);

  return {
    scoreSocial,
    valeurFormation,
    nombreParticipants: inputs.nombreParticipants,
    tauxRetentionSaison: inputs.tauxRetentionSaison,
    heuresFormation: inputs.heuresFormation,
    scoreEfficaciteCitoyenne: inputs.scoreEfficaciteCitoyenne,
    totalHeuresCitoyennes: inputs.nombreParticipants * inputs.heuresFormation,
  };
}

// ─────────────────────────────────────────────
// DIMENSION 4 — VALEUR POLITIQUE ET INSTITUTIONNELLE
// ─────────────────────────────────────────────

/**
 * Score d'influence politique composite (0–100)
 */
export function calculerScorePolitique({
  nombreReferencesOfficielle,
  nombreDecisionsInfluencees,
  nombrePartenariatsFormels,
  nombreArticlesMedias,
  nombreInstancesGouvernance,
}) {
  const scoreRefs = Math.min(nombreReferencesOfficielle * 8, 30) * (30 / 30);
  const scoreDecisions = Math.min(nombreDecisionsInfluencees * 15, 30) * (30 / 30);
  const scorePartenariats = Math.min(nombrePartenariatsFormels * 5, 20) * (20 / 20);
  const scoreMedias = Math.min(nombreArticlesMedias * 2, 10) * (10 / 10);
  const scoreInstances = Math.min(nombreInstancesGouvernance * 5, 10) * (10 / 10);

  return Math.round(scoreRefs + scoreDecisions + scorePartenariats + scoreMedias + scoreInstances);
}

export function calculerValeurPolitique(inputs) {
  const scorePolitique = calculerScorePolitique(inputs);

  return {
    scorePolitique,
    nombreReferencesOfficielle: inputs.nombreReferencesOfficielle,
    nombreDecisionsInfluencees: inputs.nombreDecisionsInfluencees,
    nombrePartenariatsFormels: inputs.nombrePartenariatsFormels,
    nombreArticlesMedias: inputs.nombreArticlesMedias,
    nombreInstancesGouvernance: inputs.nombreInstancesGouvernance,
    // Portée médiatique estimée (lecteurs)
    porteeMediasEstimee: inputs.nombreArticlesMedias * 4500,
  };
}

// ─────────────────────────────────────────────
// CALCUL GLOBAL — SCORE COMPOSITE D'IMPACT
// ─────────────────────────────────────────────

/**
 * Score d'impact global pondéré (0–100)
 * Pondération basée sur les priorités stratégiques CEQ
 */
export function calculerScoreImpactGlobal({ scoreScientifique, scoreSocial, scorePolitique, roi }) {
  const roiNormalise = Math.min(roi / 10, 100); // ROI > 1000% = score max

  return Math.round(
    scoreScientifique * 0.30 +
    scoreSocial * 0.25 +
    scorePolitique * 0.25 +
    roiNormalise * 0.20
  );
}

/**
 * Interprète le score global et retourne un niveau d'impact
 */
export function interpreterScore(score) {
  if (score >= 80) return { niveau: 'Exceptionnel', couleur: '#059669', emoji: '🌟' };
  if (score >= 65) return { niveau: 'Élevé', couleur: '#1DB7AE', emoji: '💧' };
  if (score >= 50) return { niveau: 'Solide', couleur: '#0E3A5D', emoji: '📊' };
  if (score >= 35) return { niveau: 'En développement', couleur: '#D97706', emoji: '🌱' };
  return { niveau: 'À renforcer', couleur: '#DC2626', emoji: '⚠️' };
}

// ─────────────────────────────────────────────
// FONCTION PRINCIPALE — CALCUL COMPLET
// ─────────────────────────────────────────────

/**
 * Calcule toutes les dimensions de valeur d'un seul coup
 * @param {Object} inputs — toutes les variables du formulaire
 * @returns {Object} — résultats complets par dimension + score global
 */
export function calculerTout(inputs) {
  const economique = calculerValeurEconomique(inputs);
  const scientifique = calculerValeurScientifique(inputs);
  const sociale = calculerValeurSociale(inputs);
  const politique = calculerValeurPolitique(inputs);

  const scoreImpactGlobal = calculerScoreImpactGlobal({
    scoreScientifique: scientifique.scoreScientifique,
    scoreSocial: sociale.scoreSocial,
    scorePolitique: politique.scorePolitique,
    roi: economique.roi,
  });

  const interpretation = interpreterScore(scoreImpactGlobal);

  // Valeur totale tous types confondus
  const valeurTotaleElargie =
    economique.valeurBruteTotale +
    scientifique.valeurDonnees +
    sociale.valeurFormation;

  return {
    economique,
    scientifique,
    sociale,
    politique,
    scoreImpactGlobal,
    interpretation,
    valeurTotaleElargie,
    // Données pour le radar chart des 4 dimensions
    radarData: [
      { dimension: 'Économique', score: Math.min(economique.roi / 10, 100), fullMark: 100 },
      { dimension: 'Scientifique', score: scientifique.scoreScientifique, fullMark: 100 },
      { dimension: 'Sociale', score: sociale.scoreSocial, fullMark: 100 },
      { dimension: 'Politique', score: politique.scorePolitique, fullMark: 100 },
    ],
    // Données pour le graphique de valeur totale élargie
    valeurEtendueData: [
      { nom: 'Bénévolat', valeur: economique.valeurBenevole },
      { nom: 'Terrain évité', valeur: economique.coutTerrainEvite },
      { nom: 'Labo évité', valeur: economique.coutLaboEvite },
      { nom: 'Valeur données', valeur: scientifique.valeurDonnees },
      { nom: 'Formation', valeur: sociale.valeurFormation },
    ],
  };
}

// ─────────────────────────────────────────────
// UTILITAIRES DE FORMATAGE
// ─────────────────────────────────────────────

/**
 * Formate un montant en dollars canadiens
 */
export function formatCAD(montant) {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(montant);
}

/**
 * Formate un nombre avec séparateur de milliers (fr-CA)
 */
export function formatNombre(nombre, decimales = 0) {
  return new Intl.NumberFormat('fr-CA', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(nombre);
}
