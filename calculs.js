/**
 * calculs.js — Moteur de calcul de la valeur des projets de science participative de l'eau
 * Collectif Eau Québec (CEQ) — 2026
 *
 * Versions corrigée pour éviter les scores à 0 et optimiser les graphiques.
 */

// ─────────────────────────────────────────────
// CONSTANTES DE RÉFÉRENCE (contexte québécois)
// ─────────────────────────────────────────────
export const TAUX_REFERENCE = {
  benevoleHoraire: 25, // Taux horaire équivalent bénévole (technicien env. Québec)
  sortieProfessionnelle: 150, // Coût d'une sortie terrain avec consultant
  parametreLaboratoire: 45, // Coût moyen d'un paramètre en labo commercial
  observationUnitaire: 45, // Valeur d'une observation valide en base publique
  coutEquivalentGouvernemental: 85000, // Coût ETP gouvernemental équivalent
};

// ─────────────────────────────────────────────
// VALEURS PAR DÉFAUT — Exemple projet type CEQ
// ─────────────────────────────────────────────
export const VALEURS_DEFAUT = {
  nombreBenevoles: 30,
  heuresParBenevole: 12,
  tauxHoraireBenevole: TAUX_REFERENCE.benevoleHoraire,

  nombreSorties: 40,
  coutSortieProfessionnelle: TAUX_REFERENCE.sortieProfessionnelle,
  nombreParametres: 6,
  coutParametreLabo: TAUX_REFERENCE.parametreLaboratoire,

  coutEquipement: 3000,
  coutCoordination: 12000,
  subventionRecue: 20000,

  nombreObservationsValides: 1200,
  pourcentageZonesNonCouvertes: 65,
  tauxConformiteProtocoles: 88,
  nombrePublications: 2,

  nombreParticipants: 45,
  heuresFormation: 16,
  tauxRetentionSaison: 72,
  scoreEfficaciteCitoyenne: 3.8,
  diversiteAge: 4,

  nombreReferencesOfficielle: 3,
  nombreDecisionsInfluencees: 1,
  nombrePartenariatsFormels: 4,
  nombreArticlesMedias: 6,
  nombreInstancesGouvernance: 2,
};

// ─────────────────────────────────────────────
// DIMENSION 1 — VALEUR ÉCONOMIQUE
// ─────────────────────────────────────────────
export function calculerValeurBenevole({ nombreBenevoles, heuresParBenevole, tauxHoraireBenevole }) {
  return (Number(nombreBenevoles) || 0) * (Number(heuresParBenevole) || 0) * (Number(tauxHoraireBenevole) || 0);
}

export function calculerCoutTerrainEvite({ nombreSorties, coutSortieProfessionnelle }) {
  return (Number(nombreSorties) || 0) * (Number(coutSortieProfessionnelle) || 0);
}

export function calculerCoutLaboEvite({ nombreSorties, nombreParametres, coutParametreLabo }) {
  return (Number(nombreSorties) || 0) * (Number(nombreParametres) || 0) * (Number(coutParametreLabo) || 0);
}

export function calculerCoutsFonctionnement({ coutEquipement, coutCoordination }) {
  return (Number(coutEquipement) || 0) * (Number(coutCoordination) || 0);
}

export function calculerValeurEconomique(inputs) {
  const valeurBenevole = calculerValeurBenevole(inputs);
  const coutTerrainEvite = calculerCoutTerrainEvite(inputs);
  const coutLaboEvite = calculerCoutLaboEvite(inputs);
  const valeurBruteTotale = valeurBenevole + coutTerrainEvite + coutLaboEvite;

  const coutsFonctionnement = (Number(inputs.coutEquipement) || 0) + (Number(inputs.coutCoordination) || 0);

  const roi = coutsFonctionnement > 0 ? ((valeurBruteTotale - coutsFonctionnement) / coutsFonctionnement) * 100 : 0;
  const ratioBeneficeCout = coutsFonctionnement > 0 ? valeurBruteTotale / coutsFonctionnement : valeurBruteTotale > 0 ? 5 : 0;
  const levierFinancement = (Number(inputs.subventionRecue) || 0) > 0 ? valeurBruteTotale / Number(inputs.subventionRecue) : 0;

  return {
    valeurBenevole,
    coutTerrainEvite,
    coutLaboEvite,
    valeurBruteTotale,
    coutsFonctionnement,
    roi,
    ratioBeneficeCout,
    levierFinancement,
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
export function calculerValeurDonnees({ nombreObservationsValides }) {
  return (Number(nombreObservationsValides) || 0) * TAUX_REFERENCE.observationUnitaire;
}

export function calculerScoreScientifique({ pourcentageZonesNonCouvertes, tauxConformiteProtocoles, nombrePublications, nombreObservationsValides }) {
  const scoreCouverture = Math.min(Number(pourcentageZonesNonCouvertes) || 0, 100) * 0.35;
  const scoreConformite = Math.min(Number(tauxConformiteProtocoles) || 0, 100) * 0.40;
  const scorePublications = Math.min((Number(nombrePublications) || 0) * 10, 25) * 0.15;
  const scoreVolume = Math.min(((Number(nombreObservationsValides) || 0) / 600) * 100, 100) * 0.10; // Ajusté à 600 observations pour être plus réaliste au QC

  return Math.round(scoreCouverture + scoreConformite + scorePublications + scoreVolume);
}

export function calculerValeurScientifique(inputs) {
  const valeurDonnees = calculerValeurDonnees(inputs);
  const scoreScientifique = calculerScoreScientifique(inputs);

  return {
    valeurDonnees,
    scoreScientifique,
    nombreObservationsValides: Number(inputs.nombreObservationsValides) || 0,
    tauxConformiteProtocoles: Number(inputs.tauxConformiteProtocoles) || 0,
    pourcentageZonesNonCouvertes: Number(inputs.pourcentageZonesNonCouvertes) || 0,
    densiteHebdomadaire: Math.round((Number(inputs.nombreObservationsValides) || 0) / 52),
    equivalentETPGouvernemental: (valeurDonnees / TAUX_REFERENCE.coutEquivalentGouvernemental).toFixed(2),
  };
}

// ─────────────────────────────────────────────
// DIMENSION 3 — VALEUR SOCIALE ET ÉDUCATIVE
// ─────────────────────────────────────────────
export function calculerScoreSocial({ tauxRetentionSaison, scoreEfficaciteCitoyenne, diversiteAge, heuresFormation, nombreParticipants }) {
  const scoreRetention = Math.min(Number(tauxRetentionSaison) || 0, 100) * 0.30;
  const scoreEfficacite = ((Number(scoreEfficaciteCitoyenne) || 0) / 5) * 100 * 0.25;
  const scoreDiversite = ((Number(diversiteAge) || 0) / 5) * 100 * 0.20;
  const scoreFormation = Math.min(((Number(heuresFormation) || 0) / 30) * 100, 100) * 0.15;
  const scorePortee = Math.min(((Number(nombreParticipants) || 0) / 100) * 100, 100) * 0.10;

  return Math.round(scoreRetention + scoreEfficacite + scoreDiversite + scoreFormation + scorePortee);
}

export function calculerValeurFormation({ heuresFormation, nombreParticipants, tauxHoraireBenevole }) {
  return (Number(heuresFormation) || 0) * (Number(nombreParticipants) || 0) * ((Number(tauxHoraireBenevole) || 25) * 0.5);
}

export function calculerValeurSociale(inputs) {
  const scoreSocial = calculerScoreSocial(inputs);
  const valeurFormation = calculerValeurFormation(inputs);

  return {
    scoreSocial,
    valeurFormation,
    nombreParticipants: Number(inputs.nombreParticipants) || 0,
    tauxRetentionSaison: Number(inputs.tauxRetentionSaison) || 0,
    heuresFormation: Number(inputs.heuresFormation) || 0,
    scoreEfficaciteCitoyenne: Number(inputs.scoreEfficaciteCitoyenne) || 0,
    totalHeuresCitoyennes: (Number(inputs.nombreParticipants) || 0) * (Number(inputs.heuresFormation) || 0),
  };
}

// ─────────────────────────────────────────────
// DIMENSION 4 — VALEUR POLITIQUE
// ─────────────────────────────────────────────
export function calculerScorePolitique({ nombreReferencesOfficielle, nombreDecisionsInfluencees, nombrePartenariatsFormels, nombreArticlesMedias, nombreInstancesGouvernance }) {
  const scoreRefs = Math.min((Number(nombreReferencesOfficielle) || 0) * 8, 30);
  const scoreDecisions = Math.min((Number(nombreDecisionsInfluencees) || 0) * 15, 30);
  const scorePartenariats = Math.min((Number(nombrePartenariatsFormels) || 0) * 5, 20);
  const scoreMedias = Math.min((Number(nombreArticlesMedias) || 0) * 2, 10);
  const scoreInstances = Math.min((Number(nombreInstancesGouvernance) || 0) * 5, 10);

  return Math.round(scoreRefs + scoreDecisions + scorePartenariats + scoreMedias + scoreInstances);
}

export function calculerValeurPolitique(inputs) {
  const scorePolitique = calculerScorePolitique(inputs);

  return {
    scorePolitique,
    nombreReferencesOfficielle: Number(inputs.nombreReferencesOfficielle) || 0,
    nombreDecisionsInfluencees: Number(inputs.nombreDecisionsInfluencees) || 0,
    nombrePartenariatsFormels: Number(inputs.nombrePartenariatsFormels) || 0,
    nombreArticlesMedias: Number(inputs.nombreArticlesMedias) || 0,
    nombreInstancesGouvernance: Number(inputs.nombreInstancesGouvernance) || 0,
    porteeMediasEstimee: (Number(inputs.nombreArticlesMedias) || 0) * 4500,
  };
}

// ─────────────────────────────────────────────
// CALCUL GLOBAL — SCORE COMPOSITE D'IMPACT
// ─────────────────────────────────────────────
export function calculerScoreImpactGlobal({ scoreScientifique, scoreSocial, scorePolitique, scoreEconomique }) {
  return Math.round(
    scoreScientifique * 0.30 +
    scoreSocial * 0.25 +
    scorePolitique * 0.25 +
    scoreEconomique * 0.20
  );
}

export function interpreterScore(score) {
  if (score >= 80) return { niveau: 'Exceptionnel', couleur: '#059669', emoji: '🌟' };
  if (score >= 65) return { niveau: 'Élevé', couleur: '#1DB7AE', emoji: '💧' };
  if (score >= 50) return { niveau: 'Solide', couleur: '#0E3A5D', emoji: '📊' };
  if (score >= 35) return { niveau: 'En développement', couleur: '#D97706', emoji: '🌱' };
  return { niveau: 'À renforcer', couleur: '#DC2626', emoji: '⚠️' };
}

export function calculerTout(inputs) {
  const economique = calculerValeurEconomique(inputs);
  const scientifique = calculerValeurScientifique(inputs);
  const sociale = calculerValeurSociale(inputs);
  const politique = calculerValeurPolitique(inputs);

  // Normalisation du score économique basée sur le ratio Bénéfice-Coût (1 = 40%, 3 = 100%)
  const scoreEconomiqueNormalise = Math.min((economique.ratioBeneficeCout / 3) * 100, 100);

  const scoreImpactGlobal = calculerScoreImpactGlobal({
    scoreScientifique: scientifique.scoreScientifique,
    scoreSocial: sociale.scoreSocial,
    scorePolitique: politique.scorePolitique,
    scoreEconomique: scoreEconomiqueNormalise,
  });

  const interpretation = interpreterScore(scoreImpactGlobal);
  const valeurTotaleElargie = economique.valeurBruteTotale + scientifique.valeurDonnees + sociale.valeurFormation;

  return {
    economique,
    scientifique,
    sociale,
    politique,
    scoreImpactGlobal,
    interpretation,
    valeurTotaleElargie,
    radarData: [
      { dimension: 'Économique', score: Math.round(scoreEconomiqueNormalise), fullMark: 100 },
      { dimension: 'Scientifique', score: scientifique.scoreScientifique, fullMark: 100 },
      { dimension: 'Sociale', score: sociale.scoreSocial, fullMark: 100 },
      { dimension: 'Politique', score: politique.scorePolitique, fullMark: 100 },
    ],
    valeurEtendueData: [
      { nom: 'Bénévolat', valeur: economique.valeurBenevole },
      { nom: 'Terrain évité', valeur: economique.coutTerrainEvite },
      { nom: 'Labo évité', valeur: economique.coutLaboEvite },
      { nom: 'Valeur données', valeur: scientifique.valeurDonnees },
      { nom: 'Formation', valeur: sociale.valeurFormation },
    ],
  };
}

export function formatCAD(montant) {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(montant);
}

export function formatNombre(nombre, decimales = 0) {
  return new Intl.NumberFormat('fr-CA', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(nombre);
}
