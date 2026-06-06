'use client';

/**
 * page.js — Interface principale du Calculateur de Valeur CEQ
 * Collectif Eau Québec — Outil d'évaluation d'impact SPE-Eau
 *
 * Architecture : Single Page Application en 3 colonnes
 *   Gauche   → Formulaire d'entrée organisé en 6 sections (onglets)
 *   Centre   → Tableau de bord visuel (KPIs, graphiques)
 *   Bas      → Rapport narratif exportable (impression)
 */

import { useState, useMemo, useCallback } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Droplets, TrendingUp, Users, FlaskConical, BookOpen,
  Landmark, Printer, ChevronDown, ChevronUp, Star,
  ArrowRight, Activity, Globe, Leaf,
} from 'lucide-react';

import {
  calculerTout,
  VALEURS_DEFAUT,
  formatCAD,
  formatNombre,
} from '../utils/calculs';

// ─────────────────────────────────────────────
// PALETTE DE COULEURS CEQ
// ─────────────────────────────────────────────
const COULEURS = {
  marine:    '#0E3A5D',
  teal:      '#1DB7AE',
  vert:      '#2E8B57',
  vertClair: '#4A9D7F',
  bleuCiel:  '#4A90C4',
  or:        '#C9A227',
  ardoise:   '#4A5568',
  fond:      '#F0F7FF',
};

const PALETTE_GRAPHIQUE = [
  COULEURS.teal, COULEURS.marine, COULEURS.vertClair,
  COULEURS.bleuCiel, COULEURS.or, COULEURS.vert,
];

// ─────────────────────────────────────────────
// COMPOSANTS UTILITAIRES
// ─────────────────────────────────────────────

/** Carte KPI avec icône, valeur principale et sous-titre */
function CarteKPI({ icone: Icone, titre, valeur, soustitre, couleur = COULEURS.teal, grand = false }) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-2 shadow-md border border-white/60 backdrop-blur-sm transition-transform hover:scale-[1.02]"
      style={{ background: `linear-gradient(135deg, ${couleur}15 0%, white 80%)`, borderLeft: `4px solid ${couleur}` }}
    >
      <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: couleur }}>
        <Icone size={16} />
        <span>{titre}</span>
      </div>
      <div className={`font-black tracking-tight leading-none ${grand ? 'text-3xl' : 'text-2xl'}`} style={{ color: COULEURS.marine }}>
        {valeur}
      </div>
      {soustitre && <div className="text-xs text-slate-500">{soustitre}</div>}
    </div>
  );
}

/** Slider avec affichage de valeur synchronisé */
function SliderInput({ label, valeur, onChange, min, max, pas = 1, unite = '', infobulle }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <label className="text-xs font-semibold text-slate-600">{label}</label>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: COULEURS.teal + '20', color: COULEURS.marine }}>
          {formatNombre(valeur)}{unite}
        </span>
      </div>
      <input
        type="range"
        min={min} max={max} step={pas}
        value={valeur}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ accentColor: COULEURS.teal }}
      />
      <div className="flex justify-between text-[10px] text-slate-400">
        <span>{min}{unite}</span>
        <span>{max}{unite}</span>
      </div>
      {infobulle && <p className="text-[10px] italic text-slate-400">{infobulle}</p>}
    </div>
  );
}

/** Section dépliable du formulaire */
function SectionFormulaire({ titre, icone: Icone, couleur, enfants, ouverte, onToggle }) {
  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-slate-50"
        style={{ borderLeft: `3px solid ${couleur}` }}
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg" style={{ background: couleur + '20' }}>
            <Icone size={16} style={{ color: couleur }} />
          </div>
          <span className="text-sm font-bold text-slate-700">{titre}</span>
        </div>
        {ouverte ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
      </button>
      {ouverte && (
        <div className="p-4 pt-0 bg-white flex flex-col gap-4 border-t border-slate-100">
          {enfants}
        </div>
      )}
    </div>
  );
}

/** Tooltip personnalisé pour Recharts */
function TooltipPersonnalise({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-bold text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name} : <strong>{formatCAD(p.value)}</strong></p>
      ))}
    </div>
  );
}

/** Jauge circulaire simple (SVG) */
function Jauge({ score, label, couleur, taille = 80 }) {
  const rayon = (taille - 8) / 2;
  const circonference = 2 * Math.PI * rayon;
  const offset = circonference * (1 - score / 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={taille} height={taille} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={taille / 2} cy={taille / 2} r={rayon} fill="none" stroke="#E2E8F0" strokeWidth={6} />
        <circle
          cx={taille / 2} cy={taille / 2} r={rayon} fill="none"
          stroke={couleur} strokeWidth={6}
          strokeDasharray={circonference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="text-center" style={{ marginTop: -taille * 0.55 + 'px', position: 'relative', zIndex: 1 }}>
        <div className="text-lg font-black" style={{ color: couleur }}>{score}</div>
        <div className="text-[9px] text-slate-500 font-semibold">/100</div>
      </div>
      <p className="text-[10px] text-slate-600 font-semibold text-center leading-tight mt-1">{label}</p>
    </div>
  );
}

// ─────────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ─────────────────────────────────────────────
export default function PageCalculateur() {
  // État du formulaire — initialisé avec les valeurs par défaut
  const [form, setForm] = useState({ ...VALEURS_DEFAUT });

  // Section active du formulaire
  const [sectionOuverte, setSectionOuverte] = useState('capital');

  // Onglet actif du tableau de bord
  const [ongletDashboard, setOngletDashboard] = useState('economique');

  /** Met à jour un champ du formulaire */
  const maj = useCallback((champ, valeur) => {
    setForm(prev => ({ ...prev, [champ]: valeur }));
  }, []);

  /** Calculs mis en cache — ne recalcule que si form change */
  const resultats = useMemo(() => calculerTout(form), [form]);

  const { economique, scientifique, sociale, politique, scoreImpactGlobal, interpretation, valeurTotaleElargie } = resultats;

  // ─── RENDU ───────────────────────────────────────────────

  return (
    <>
      {/* ── STYLES GLOBAUX ET IMPRESSION ─────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        :root {
          --marine: #0E3A5D;
          --teal: #1DB7AE;
          --vert: #2E8B57;
        }

        body { font-family: 'DM Sans', sans-serif; background: #F0F7FF; }
        h1, h2, h3, .titre-display { font-family: 'Syne', sans-serif; }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px; height: 16px;
          border-radius: 50%;
          background: #1DB7AE;
          cursor: pointer;
          box-shadow: 0 0 0 3px #1DB7AE30;
        }

        /* ── IMPRESSION ─────────────────────────────────── */
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; font-size: 12px; }
          .rapport-impression {
            display: block !important;
            page-break-inside: avoid;
          }
          * { box-shadow: none !important; }
        }
        .print-only { display: none; }
      `}</style>

      {/* ── EN-TÊTE ──────────────────────────────────────── */}
      <header className="no-print" style={{ background: `linear-gradient(135deg, ${COULEURS.marine} 0%, #1a5276 50%, ${COULEURS.teal}60 100%)` }}>
        <div className="max-w-screen-xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Logo / icône */}
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: COULEURS.teal }}>
                <Droplets size={24} color="white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white" style={{ background: COULEURS.or }} />
            </div>
            <div>
              <h1 className="titre-display text-xl md:text-2xl font-black text-white leading-tight">
                Évaluateur d'Impact — Science Participative de l'Eau
              </h1>
              <p className="text-xs text-teal-200 mt-0.5">
                Collectif Eau Québec (CEQ) · Outil d'évaluation multidimensionnel
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="no-print flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105"
              style={{ background: COULEURS.teal, color: 'white' }}
            >
              <Printer size={14} />
              Exporter le rapport
            </button>
          </div>
        </div>

        {/* Bandeau de score global */}
        <div className="max-w-screen-xl mx-auto px-6 pb-4">
          <div
            className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
            style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <div className="flex items-center gap-3">
              <Star size={18} style={{ color: COULEURS.or }} />
              <span className="text-white text-sm font-semibold">Score d'impact global</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-4xl font-black" style={{ color: interpretation.couleur, fontFamily: 'Syne' }}>
                {scoreImpactGlobal}
                <span className="text-lg text-white/50">/100</span>
              </div>
              <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: interpretation.couleur, color: 'white' }}>
                {interpretation.emoji} {interpretation.niveau}
              </div>
            </div>
            <div className="flex gap-6 text-center">
              <div>
                <div className="text-lg font-black" style={{ color: COULEURS.teal, fontFamily: 'Syne' }}>{formatCAD(valeurTotaleElargie)}</div>
                <div className="text-[10px] text-white/60">Valeur totale élargie</div>
              </div>
              <div>
                <div className="text-lg font-black text-white" style={{ fontFamily: 'Syne' }}>{economique.ratioBeneficeCout.toFixed(1)}×</div>
                <div className="text-[10px] text-white/60">Ratio bénéfice-coût</div>
              </div>
              <div>
                <div className="text-lg font-black text-white" style={{ fontFamily: 'Syne' }}>{economique.levierFinancement.toFixed(1)}×</div>
                <div className="text-[10px] text-white/60">Levier de financement</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── CORPS PRINCIPAL ──────────────────────────────── */}
      <main className="no-print max-w-screen-xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">

        {/* ════ COLONNE GAUCHE — FORMULAIRE ════════════════ */}
        <aside className="flex flex-col gap-3">
          <p className="text-xs text-slate-500 font-medium px-1">
            Ajustez les curseurs selon votre projet · Les résultats se mettent à jour en temps réel
          </p>

          {/* ── A. Capital humain ── */}
          <SectionFormulaire
            titre="A · Capital humain (bénévolat)"
            icone={Users}
            couleur={COULEURS.teal}
            ouverte={sectionOuverte === 'capital'}
            onToggle={() => setSectionOuverte(p => p === 'capital' ? null : 'capital')}
          >
            <SliderInput label="Bénévoles actifs" valeur={form.nombreBenevoles} onChange={v => maj('nombreBenevoles', v)} min={1} max={200} unite=" pers." />
            <SliderInput label="Heures / bénévole / an" valeur={form.heuresParBenevole} onChange={v => maj('heuresParBenevole', v)} min={2} max={100} unite=" h" />
            <SliderInput label="Taux horaire équivalent" valeur={form.tauxHoraireBenevole} onChange={v => maj('tauxHoraireBenevole', v)} min={15} max={50} unite=" $/h" infobulle="Réf. : technicien environnement, Statistique Canada 2024" />
          </SectionFormulaire>

          {/* ── B. Coûts évités ── */}
          <SectionFormulaire
            titre="B · Coûts évités (terrain + labo)"
            icone={FlaskConical}
            couleur={COULEURS.marine}
            ouverte={sectionOuverte === 'couts'}
            onToggle={() => setSectionOuverte(p => p === 'couts' ? null : 'couts')}
          >
            <SliderInput label="Sorties de terrain / an" valeur={form.nombreSorties} onChange={v => maj('nombreSorties', v)} min={1} max={200} unite=" sorties" />
            <SliderInput label="Coût d'une sortie professionnelle" valeur={form.coutSortieProfessionnelle} onChange={v => maj('coutSortieProfessionnelle', v)} min={50} max={500} unite=" $" infobulle="Transport + temps technicien. Défaut : 150 $/sortie" />
            <SliderInput label="Paramètres analysés / sortie" valeur={form.nombreParametres} onChange={v => maj('nombreParametres', v)} min={1} max={20} unite=" param." />
            <SliderInput label="Coût laboratoire / paramètre" valeur={form.coutParametreLabo} onChange={v => maj('coutParametreLabo', v)} min={20} max={150} unite=" $" infobulle="Labo commercial accrédité MELCCFP. Défaut : 45 $/param." />
          </SectionFormulaire>

          {/* ── C. Investissements ── */}
          <SectionFormulaire
            titre="C · Investissements & financement"
            icone={TrendingUp}
            couleur={COULEURS.or}
            ouverte={sectionOuverte === 'invest'}
            onToggle={() => setSectionOuverte(p => p === 'invest' ? null : 'invest')}
          >
            <SliderInput label="Coût équipements / kits" valeur={form.coutEquipement} onChange={v => maj('coutEquipement', v)} min={0} max={20000} pas={100} unite=" $" />
            <SliderInput label="Coordination / animation" valeur={form.coutCoordination} onChange={v => maj('coutCoordination', v)} min={0} max={80000} pas={500} unite=" $" />
            <SliderInput label="Subvention reçue (levier)" valeur={form.subventionRecue} onChange={v => maj('subventionRecue', v)} min={1000} max={200000} pas={1000} unite=" $" infobulle="Utilisée pour calculer le levier de financement" />
          </SectionFormulaire>

          {/* ── D. Valeur scientifique ── */}
          <SectionFormulaire
            titre="D · Valeur scientifique"
            icone={Activity}
            couleur={COULEURS.vertClair}
            ouverte={sectionOuverte === 'science'}
            onToggle={() => setSectionOuverte(p => p === 'science' ? null : 'science')}
          >
            <SliderInput label="Observations valides / an" valeur={form.nombreObservationsValides} onChange={v => maj('nombreObservationsValides', v)} min={10} max={10000} pas={10} unite=" obs." />
            <SliderInput label="Zones non couvertes atteintes" valeur={form.pourcentageZonesNonCouvertes} onChange={v => maj('pourcentageZonesNonCouvertes', v)} min={0} max={100} unite=" %" infobulle="% des stations en zones hors réseau gouvernemental" />
            <SliderInput label="Conformité aux protocoles" valeur={form.tauxConformiteProtocoles} onChange={v => maj('tauxConformiteProtocoles', v)} min={0} max={100} unite=" %" infobulle="RSVL, SurVol Benthos, protocoles CEQ" />
            <SliderInput label="Publications / rapports cités" valeur={form.nombrePublications} onChange={v => maj('nombrePublications', v)} min={0} max={20} unite=" pub." />
          </SectionFormulaire>

          {/* ── E. Impact social ── */}
          <SectionFormulaire
            titre="E · Impact social et éducatif"
            icone={BookOpen}
            couleur={COULEURS.bleuCiel}
            ouverte={sectionOuverte === 'social'}
            onToggle={() => setSectionOuverte(p => p === 'social' ? null : 'social')}
          >
            <SliderInput label="Participants totaux" valeur={form.nombreParticipants} onChange={v => maj('nombreParticipants', v)} min={1} max={500} unite=" pers." />
            <SliderInput label="Heures de formation dispensées" valeur={form.heuresFormation} onChange={v => maj('heuresFormation', v)} min={0} max={80} unite=" h" />
            <SliderInput label="Taux de rétention inter-saison" valeur={form.tauxRetentionSaison} onChange={v => maj('tauxRetentionSaison', v)} min={0} max={100} unite=" %" />
            <SliderInput label="Sentiment d'efficacité citoyenne" valeur={form.scoreEfficaciteCitoyenne} onChange={v => maj('scoreEfficaciteCitoyenne', v)} min={1} max={5} pas={0.1} unite=" /5" infobulle="Échelle de Likert 1–5, 3 items (pré/post saison)" />
          </SectionFormulaire>

          {/* ── F. Influence politique ── */}
          <SectionFormulaire
            titre="F · Influence politique & institutionnelle"
            icone={Landmark}
            couleur={COULEURS.vert}
            ouverte={sectionOuverte === 'politique'}
            onToggle={() => setSectionOuverte(p => p === 'politique' ? null : 'politique')}
          >
            <SliderInput label="Références dans docs officiels" valeur={form.nombreReferencesOfficielle} onChange={v => maj('nombreReferencesOfficielle', v)} min={0} max={20} unite=" réf." infobulle="PDE, plans directeurs, politiques municipales" />
            <SliderInput label="Décisions influencées" valeur={form.nombreDecisionsInfluencees} onChange={v => maj('nombreDecisionsInfluencees', v)} min={0} max={10} unite=" déc." />
            <SliderInput label="Partenariats formels (protocoles)" valeur={form.nombrePartenariatsFormels} onChange={v => maj('nombrePartenariatsFormels', v)} min={0} max={20} unite=" part." />
            <SliderInput label="Articles médias" valeur={form.nombreArticlesMedias} onChange={v => maj('nombreArticlesMedias', v)} min={0} max={50} unite=" art." />
            <SliderInput label="Instances de gouvernance" valeur={form.nombreInstancesGouvernance} onChange={v => maj('nombreInstancesGouvernance', v)} min={0} max={10} unite=" inst." />
          </SectionFormulaire>
        </aside>

        {/* ════ COLONNE DROITE — TABLEAU DE BORD ══════════ */}
        <section className="flex flex-col gap-6">

          {/* ── Onglets de navigation ── */}
          <div className="flex gap-2 flex-wrap no-print">
            {[
              { id: 'economique', label: 'Économique', icone: TrendingUp },
              { id: 'scientifique', label: 'Scientifique', icone: Activity },
              { id: 'social', label: 'Social', icone: Users },
              { id: 'politique', label: 'Politique', icone: Landmark },
              { id: 'synthese', label: 'Synthèse globale', icone: Star },
            ].map(({ id, label, icone: Ic }) => (
              <button
                key={id}
                onClick={() => setOngletDashboard(id)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                style={ongletDashboard === id
                  ? { background: COULEURS.marine, color: 'white' }
                  : { background: 'white', color: COULEURS.ardoise, border: '1px solid #E2E8F0' }
                }
              >
                <Ic size={13} />
                {label}
              </button>
            ))}
          </div>

          {/* ════════════════════════════════════════════════
              ONGLET ÉCONOMIQUE
          ════════════════════════════════════════════════ */}
          {ongletDashboard === 'economique' && (
            <div className="flex flex-col gap-4">
              {/* KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <CarteKPI icone={TrendingUp} titre="Valeur économique brute" valeur={formatCAD(economique.valeurBruteTotale)} soustitre="Bénévolat + terrain + labo" couleur={COULEURS.teal} grand />
                <CarteKPI icone={TrendingUp} titre="ROI" valeur={`${formatNombre(economique.roi, 0)} %`} soustitre="Retour sur investissement" couleur={COULEURS.vert} />
                <CarteKPI icone={Users} titre="Valeur bénévole" valeur={formatCAD(economique.valeurBenevole)} soustitre={`${form.nombreBenevoles} pers. × ${form.heuresParBenevole} h`} couleur={COULEURS.bleuCiel} />
                <CarteKPI icone={Leaf} titre="Terrain évité" valeur={formatCAD(economique.coutTerrainEvite)} soustitre={`${form.nombreSorties} sorties`} couleur={COULEURS.vertClair} />
                <CarteKPI icone={FlaskConical} titre="Labo évité" valeur={formatCAD(economique.coutLaboEvite)} soustitre={`${form.nombreParametres} param./sortie`} couleur={COULEURS.marine} />
                <CarteKPI icone={TrendingUp} titre="Levier financement" valeur={`${economique.levierFinancement.toFixed(2)}×`} soustitre="Sur subvention reçue" couleur={COULEURS.or} />
              </div>

              {/* Graphique répartition de la valeur */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-4">Répartition de la valeur économique générée</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={resultats.valeurEtendueData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="nom" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={v => `${Math.round(v / 1000)}k$`} tick={{ fontSize: 11 }} />
                    <Tooltip content={<TooltipPersonnalise />} />
                    <Bar dataKey="valeur" name="Valeur ($)" radius={[6, 6, 0, 0]}>
                      {resultats.valeurEtendueData.map((_, i) => (
                        <Cell key={i} fill={PALETTE_GRAPHIQUE[i % PALETTE_GRAPHIQUE.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Diagramme circulaire */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-4">Composition de la valeur (bénévolat / terrain / labo)</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={economique.repartition}
                      cx="50%" cy="50%"
                      innerRadius={60} outerRadius={90}
                      paddingAngle={3}
                      dataKey="valeur"
                      label={({ nom, percent }) => `${nom} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {economique.repartition.map((entry, i) => (
                        <Cell key={i} fill={entry.couleur} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCAD(v)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════
              ONGLET SCIENTIFIQUE
          ════════════════════════════════════════════════ */}
          {ongletDashboard === 'scientifique' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <CarteKPI icone={Activity} titre="Valeur des données" valeur={formatCAD(scientifique.valeurDonnees)} soustitre={`${form.nombreObservationsValides} observations`} couleur={COULEURS.vertClair} grand />
                <CarteKPI icone={Globe} titre="Score scientifique" valeur={`${scientifique.scoreScientifique}/100`} soustitre="Couverture, conformité, publications" couleur={COULEURS.marine} />
                <CarteKPI icone={Activity} titre="Zones non couvertes" valeur={`${form.pourcentageZonesNonCouvertes} %`} soustitre="Hors réseau gouvernemental" couleur={COULEURS.teal} />
                <CarteKPI icone={Activity} titre="Conformité protocoles" valeur={`${form.tauxConformiteProtocoles} %`} soustitre="RSVL / SurVol Benthos / CEQ" couleur={COULEURS.bleuCiel} />
                <CarteKPI icone={Activity} titre="Densité hebdomadaire" valeur={`${scientifique.densiteHebdomadaire} obs/sem.`} soustitre="Moyenne annuelle" couleur={COULEURS.vert} />
                <CarteKPI icone={TrendingUp} titre="Équiv. ETP gouvernemental" valeur={`${scientifique.equivalentETPGouvernemental} ETP`} soustitre="Postes à 85 000 $/an" couleur={COULEURS.or} />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-3">Indicateurs scientifiques clés</h3>
                <div className="flex flex-wrap gap-6 justify-around pt-2">
                  <Jauge score={scientifique.scoreScientifique} label="Score scientifique" couleur={COULEURS.vertClair} taille={100} />
                  <Jauge score={form.tauxConformiteProtocoles} label="Conformité protocoles" couleur={COULEURS.marine} taille={100} />
                  <Jauge score={Math.min(form.pourcentageZonesNonCouvertes, 100)} label="Couverture zones" couleur={COULEURS.teal} taille={100} />
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════
              ONGLET SOCIAL
          ════════════════════════════════════════════════ */}
          {ongletDashboard === 'social' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <CarteKPI icone={Users} titre="Score social" valeur={`${sociale.scoreSocial}/100`} soustitre="Rétention, efficacité, diversité" couleur={COULEURS.bleuCiel} grand />
                <CarteKPI icone={BookOpen} titre="Valeur formation" valeur={formatCAD(sociale.valeurFormation)} soustitre="Équivalent formateur professionnel" couleur={COULEURS.teal} />
                <CarteKPI icone={Users} titre="Participants" valeur={formatNombre(form.nombreParticipants)} soustitre="Citoyens engagés" couleur={COULEURS.vert} />
                <CarteKPI icone={Activity} titre="Rétention inter-saison" valeur={`${form.tauxRetentionSaison} %`} soustitre="Participants fidélisés" couleur={COULEURS.marine} />
                <CarteKPI icone={Star} titre="Efficacité citoyenne" valeur={`${form.scoreEfficaciteCitoyenne.toFixed(1)} /5`} soustitre="Likert — sentiment d'impact" couleur={COULEURS.or} />
                <CarteKPI icone={BookOpen} titre="Total heures citoyennes" valeur={`${formatNombre(sociale.totalHeuresCitoyennes)} h`} soustitre="Formation dispensée" couleur={COULEURS.vertClair} />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-3">Profil social du projet</h3>
                <div className="flex flex-wrap gap-6 justify-around pt-2">
                  <Jauge score={sociale.scoreSocial} label="Score social" couleur={COULEURS.bleuCiel} taille={100} />
                  <Jauge score={form.tauxRetentionSaison} label="Rétention" couleur={COULEURS.vert} taille={100} />
                  <Jauge score={Math.round((form.scoreEfficaciteCitoyenne / 5) * 100)} label="Efficacité" couleur={COULEURS.teal} taille={100} />
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════
              ONGLET POLITIQUE
          ════════════════════════════════════════════════ */}
          {ongletDashboard === 'politique' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <CarteKPI icone={Landmark} titre="Score d'influence" valeur={`${politique.scorePolitique}/100`} soustitre="Références, décisions, partenariats" couleur={COULEURS.vert} grand />
                <CarteKPI icone={Globe} titre="Portée médiatique" valeur={formatNombre(politique.porteeMediasEstimee)} soustitre="Lecteurs estimés" couleur={COULEURS.teal} />
                <CarteKPI icone={Landmark} titre="Partenariats formels" valeur={form.nombrePartenariatsFormels} soustitre="Protocoles d'entente / lettres" couleur={COULEURS.marine} />
                <CarteKPI icone={Activity} titre="Docs officiels" valeur={form.nombreReferencesOfficielle} soustitre="PDE, plans directeurs, politiques" couleur={COULEURS.bleuCiel} />
                <CarteKPI icone={TrendingUp} titre="Décisions influencées" valeur={form.nombreDecisionsInfluencees} soustitre="Municipales / gouvernementales" couleur={COULEURS.or} />
                <CarteKPI icone={Globe} titre="Instances gouvernance" valeur={form.nombreInstancesGouvernance} soustitre="Tables de concertation, comités" couleur={COULEURS.vertClair} />
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-3">Profil d'influence politique</h3>
                <div className="flex flex-wrap gap-6 justify-around pt-2">
                  <Jauge score={Math.min(politique.scorePolitique, 100)} label="Influence globale" couleur={COULEURS.vert} taille={100} />
                  <Jauge score={Math.min(form.nombrePartenariatsFormels * 5, 100)} label="Partenariats" couleur={COULEURS.teal} taille={100} />
                  <Jauge score={Math.min(form.nombreDecisionsInfluencees * 15, 100)} label="Décisions" couleur={COULEURS.marine} taille={100} />
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════
              ONGLET SYNTHÈSE GLOBALE
          ════════════════════════════════════════════════ */}
          {ongletDashboard === 'synthese' && (
            <div className="flex flex-col gap-4">
              {/* Radar des 4 dimensions */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-bold text-slate-700 mb-1">Radar des 4 dimensions d'impact</h3>
                <p className="text-xs text-slate-400 mb-3">Score normalisé sur 100 par dimension</p>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart cx="50%" cy="50%" outerRadius={110} data={resultats.radarData}>
                    <PolarGrid stroke="#E2E8F0" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke={COULEURS.teal}
                      fill={COULEURS.teal}
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                    <Tooltip formatter={(v) => `${v}/100`} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Scores synthétiques */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center gap-2">
                  <Jauge score={Math.min(Math.round(economique.roi / 10), 100)} label="Économique" couleur={COULEURS.teal} taille={80} />
                  <p className="text-[10px] text-slate-500 text-center">ROI {formatNombre(economique.roi, 0)} %</p>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center gap-2">
                  <Jauge score={scientifique.scoreScientifique} label="Scientifique" couleur={COULEURS.vertClair} taille={80} />
                  <p className="text-[10px] text-slate-500 text-center">{formatCAD(scientifique.valeurDonnees)} données</p>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center gap-2">
                  <Jauge score={sociale.scoreSocial} label="Social" couleur={COULEURS.bleuCiel} taille={80} />
                  <p className="text-[10px] text-slate-500 text-center">{form.nombreParticipants} participants</p>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center gap-2">
                  <Jauge score={Math.min(politique.scorePolitique, 100)} label="Politique" couleur={COULEURS.vert} taille={80} />
                  <p className="text-[10px] text-slate-500 text-center">{form.nombrePartenariatsFormels} partenariats</p>
                </div>
              </div>

              {/* Score global */}
              <div
                className="rounded-2xl p-6 text-center"
                style={{ background: `linear-gradient(135deg, ${COULEURS.marine} 0%, #1a5276 100%)` }}
              >
                <p className="text-white/70 text-xs font-semibold mb-1">Score d'impact global pondéré</p>
                <div className="text-6xl font-black" style={{ fontFamily: 'Syne', color: COULEURS.teal }}>
                  {scoreImpactGlobal}
                  <span className="text-2xl text-white/40">/100</span>
                </div>
                <div className="mt-2 inline-block px-4 py-1.5 rounded-full text-sm font-bold" style={{ background: interpretation.couleur, color: 'white' }}>
                  {interpretation.emoji} Impact {interpretation.niveau}
                </div>
                <p className="text-white/60 text-xs mt-3">
                  Valeur totale élargie : <strong className="text-white">{formatCAD(valeurTotaleElargie)}</strong> ·
                  Levier : <strong className="text-white">{economique.levierFinancement.toFixed(1)}×</strong>
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ════ RAPPORT NARRATIF (bas de page + impression) ════ */}
      <section className="no-print max-w-screen-xl mx-auto px-4 md:px-6 pb-10">
        <div
          className="rounded-3xl overflow-hidden shadow-lg border border-slate-200"
          style={{ background: 'linear-gradient(135deg, #F0F7FF 0%, white 100%)' }}
        >
          {/* En-tête du rapport */}
          <div className="px-8 py-5 flex items-center gap-3" style={{ borderBottom: `3px solid ${COULEURS.teal}`, background: COULEURS.marine }}>
            <Droplets size={20} color={COULEURS.teal} />
            <h2 className="titre-display text-lg font-black text-white">Rapport narratif — Argumentaire d'impact</h2>
          </div>

          <div className="px-8 py-6 grid md:grid-cols-2 gap-8 text-sm text-slate-700 leading-relaxed">
            {/* Argumentaire économique */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={16} style={{ color: COULEURS.teal }} />
                <h3 className="font-bold text-slate-800">Valeur économique</h3>
              </div>
              <p>
                Pour chaque dollar investi dans ce projet, la collectivité québécoise reçoit{' '}
                <strong style={{ color: COULEURS.marine }}>{economique.ratioBeneficeCout.toFixed(1)} $ de valeur</strong> en retour.
                Grâce à l'engagement de <strong>{form.nombreBenevoles} bénévoles</strong> contribuant{' '}
                <strong>{form.heuresParBenevole} heures</strong> par saison, le projet génère{' '}
                <strong>{formatCAD(economique.valeurBenevole)}</strong> en équivalent salarial — soit l'équivalent d'un technicien
                environnement à temps partiel financé par la communauté elle-même.
              </p>
              <p className="mt-3">
                Les <strong>{form.nombreSorties} sorties de terrain</strong> réalisées évitent{' '}
                <strong>{formatCAD(economique.coutTerrainEvite)}</strong> en frais de consultation professionnelle,
                et les analyses de <strong>{form.nombreParametres} paramètres</strong> par sortie remplacent{' '}
                <strong>{formatCAD(economique.coutLaboEvite)}</strong> en coûts de laboratoire commercial.
              </p>
              <div className="mt-4 p-4 rounded-xl text-xs" style={{ background: COULEURS.teal + '15', borderLeft: `3px solid ${COULEURS.teal}` }}>
                <strong>À retenir pour les bailleurs :</strong> Chaque dollar de subvention ({formatCAD(form.subventionRecue)}) génère un levier de{' '}
                <strong>{economique.levierFinancement.toFixed(1)}×</strong> en valeur totale élargie.
              </div>
            </div>

            {/* Argumentaire scientifique et social */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Activity size={16} style={{ color: COULEURS.vertClair }} />
                <h3 className="font-bold text-slate-800">Valeur scientifique et sociale</h3>
              </div>
              <p>
                Le projet produit <strong>{form.nombreObservationsValides} observations valides</strong> par année,
                représentant une valeur de données de <strong>{formatCAD(scientifique.valeurDonnees)}</strong> au coût
                institutionnel de remplacement. Ces données couvrent{' '}
                <strong>{form.pourcentageZonesNonCouvertes} % de zones hors réseau gouvernemental</strong>,
                avec une conformité aux protocoles scientifiques de <strong>{form.tauxConformiteProtocoles} %</strong>.
              </p>
              <p className="mt-3">
                Sur le plan social, le projet mobilise <strong>{form.nombreParticipants} citoyens</strong> avec un
                taux de rétention inter-saison de <strong>{form.tauxRetentionSaison} %</strong> — indicateur fort de
                l'engagement durable de la communauté. Les participants rapportent un sentiment d'efficacité
                citoyenne de <strong>{form.scoreEfficaciteCitoyenne.toFixed(1)}/5</strong>.
              </p>
              <div className="mt-4 p-4 rounded-xl text-xs" style={{ background: COULEURS.vert + '15', borderLeft: `3px solid ${COULEURS.vert}` }}>
                <strong>À retenir pour les décideurs :</strong> Ce projet influence{' '}
                <strong>{form.nombreDecisionsInfluencees} décision(s)</strong> institutionnelles et est référencé dans{' '}
                <strong>{form.nombreReferencesOfficielle} document(s) officiels</strong> — témoignant d'une légitimité politique croissante.
              </div>
            </div>
          </div>

          {/* Conclusion */}
          <div className="px-8 py-5 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500 italic max-w-xl">
              Valeurs calculées selon les taux de référence québécois 2024 (Statistique Canada, MELCCFP).
              Méthodes : équivalent salarial bénévole, coût de remplacement institutionnel, coût évité.
              Cadre : Collectif Eau Québec / Water Rangers Business Case Toolkit.
            </p>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105 whitespace-nowrap"
              style={{ background: `linear-gradient(135deg, ${COULEURS.marine}, ${COULEURS.teal})` }}
            >
              <Printer size={15} />
              Imprimer ce rapport
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </section>

      {/* ════ SECTION D'IMPRESSION UNIQUEMENT ══════════════ */}
      <div className="rapport-impression print-only p-10">
        <div style={{ borderBottom: `4px solid ${COULEURS.teal}`, paddingBottom: 12, marginBottom: 20 }}>
          <h1 style={{ fontFamily: 'serif', fontSize: 22, color: COULEURS.marine, margin: 0 }}>
            Rapport d'impact — Science Participative de l'Eau
          </h1>
          <p style={{ fontSize: 12, color: '#666', margin: '4px 0 0' }}>
            Collectif Eau Québec (CEQ) · Généré automatiquement · {new Date().toLocaleDateString('fr-CA')}
          </p>
        </div>

        {/* Résumé exécutif */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 20 }}>
          <thead>
            <tr style={{ background: COULEURS.marine, color: 'white' }}>
              <th style={{ padding: '8px 12px', textAlign: 'left' }}>Indicateur</th>
              <th style={{ padding: '8px 12px', textAlign: 'right' }}>Valeur</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Valeur économique brute', formatCAD(economique.valeurBruteTotale)],
              ['Valeur des données (coût remplacement)', formatCAD(scientifique.valeurDonnees)],
              ['Valeur de la formation citoyenne', formatCAD(sociale.valeurFormation)],
              ['Valeur totale élargie', formatCAD(valeurTotaleElargie)],
              ['Retour sur investissement (ROI)', `${formatNombre(economique.roi, 0)} %`],
              ['Ratio bénéfice-coût', `${economique.ratioBeneficeCout.toFixed(2)} : 1`],
              ['Levier de financement', `${economique.levierFinancement.toFixed(2)} ×`],
              ['Score d'impact global', `${scoreImpactGlobal}/100 — ${interpretation.niveau}`],
              ['Score scientifique', `${scientifique.scoreScientifique}/100`],
              ['Score social', `${sociale.scoreSocial}/100`],
              ['Score politique', `${politique.scorePolitique}/100`],
            ].map(([label, val], i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? '#F8FAFC' : 'white' }}>
                <td style={{ padding: '7px 12px', borderBottom: '1px solid #E2E8F0' }}>{label}</td>
                <td style={{ padding: '7px 12px', borderBottom: '1px solid #E2E8F0', textAlign: 'right', fontWeight: 700, color: COULEURS.marine }}>{val}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={{ fontSize: 10, color: '#888', marginTop: 30 }}>
          Méthodes de calcul : équivalent salarial bénévole, coût de remplacement institutionnel, coût évité.
          Taux de référence : Statistique Canada / MELCCFP 2024. Outil développé par le Collectif Eau Québec
          en s'inspirant du Water Rangers Business Case Toolkit.
        </p>
      </div>
    </>
  );
}// ... suite et fin de l'onglet SYNTHÈSE GLOBALE
                  <RadarChart cx="50%" cy="50%" outerRadius={110} data={resultats.radarData}>
                    <PolarGrid stroke="#E2E8F0" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fill: COULEURS.marine, fontSize: 12, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <Radar
                      name="Impact du projet"
                      dataKey="score"
                      stroke={COULEURS.teal}
                      fill={COULEURS.teal}
                      fillOpacity={0.25}
                    />
                    <Tooltip formatter={(v) => `${v.toFixed(0)} / 100`} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Table récapitulative des scores */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3">
                <h3 className="text-sm font-bold text-slate-700">Résumé des dimensions de performance</h3>
                <div className="flex flex-col gap-2">
                  {[
                    { nom: 'Économique', score: Math.min(economique.roi / 10, 100).toFixed(0), desc: 'Retour sur investissement et coûts évités', coul: COULEURS.teal },
                    { nom: 'Scientifique', score: scientifique.scoreScientifique, desc: 'Fiabilité des données et couverture territoriale', coul: COULEURS.vertClair },
                    { nom: 'Sociale', score: sociale.scoreSocial, desc: 'Mobilisation citoyenne et compétences acquises', coul: COULEURS.bleuCiel },
                    { nom: 'Politique', score: politique.scorePolitique, desc: 'Légitimité institutionnelle et décisions influencées', coul: COULEURS.vert },
                  ].map((dim, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <div className="text-xs font-bold text-slate-800">{dim.nom}</div>
                        <div className="text-[10px] text-slate-500">{dim.desc}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${dim.score}%`, backgroundColor: dim.coul }} />
                        </div>
                        <span className="text-xs font-black w-8 text-right" style={{ color: dim.coul }}>{dim.score}/100</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ════════════════════════════════════════════════════════════
          RAPPORT NARRATIF EXPORTABLE (Invisible à l'écran, actif au Print)
        ════════════════════════════════════════════════════════════ */}
      <section className="print-only rapport-impression max-w-[21cm] mx-auto p-12 bg-white text-slate-800">
        {/* Entête officielle */}
        <div className="flex justify-between items-center border-b-2 pb-6" style={{ borderColor: COULEURS.marine }}>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase" style={{ color: COULEURS.marine, fontFamily: 'Syne' }}>
              Rapport d'Impact SPE-Eau
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Généré automatiquement par le Collectif Eau Québec · {new Date().toLocaleDateString('fr-CA')}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 rounded-md text-slate-700 border border-slate-200">
              Cadre méthodologique CEQ-2026
            </span>
          </div>
        </div>

        {/* Sommaire Exécutif */}
        <div className="mt-8 bg-slate-50 rounded-2xl p-6 border border-slate-100">
          <h2 className="text-base font-bold mb-3" style={{ color: COULEURS.marine, fontFamily: 'Syne' }}>
            1. Synthèse de la performance globale
          </h2>
          <p className="text-xs leading-relaxed text-slate-700">
            L'évaluation du projet selon le cadre multidimensionnel SPE-Eau démontre une performance globale qualifiée de{' '}
            <strong style={{ color: interpretation.couleur }}>{interpretation.niveau} {interpretation.emoji}</strong>, 
            avec un score composite de <strong>{scoreImpactGlobal} / 100</strong>. 
            Les efforts combinés de coordination et d'engagement citoyen ont permis de générer une valeur sociétale, scientifique et financière majeure pour la gestion intégrée des ressources en eau au Québec.
          </p>

          <div className="grid grid-cols-4 gap-4 mt-6 text-center">
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="text-lg font-black" style={{ color: COULEURS.marine }}>{formatCAD(valeurTotaleElargie)}</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">Valeur Élargie</div>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="text-lg font-black" style={{ color: COULEURS.teal }}>{economique.roi.toFixed(0)} %</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">ROI estimé</div>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="text-lg font-black" style={{ color: COULEURS.vertClair }}>{economique.ratioBeneficeCout.toFixed(1)} : 1</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">Ratio B/C</div>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="text-lg font-black" style={{ color: COULEURS.or }}>{economique.levierFinancement.toFixed(1)} ×</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">Levier Fin.</div>
            </div>
          </div>
        </div>

        {/* Détails par Dimension */}
        <div className="mt-8 flex flex-col gap-6">
          <h2 className="text-base font-bold border-b pb-2" style={{ color: COULEURS.marine, fontFamily: 'Syne' }}>
            2. Analyse détaillée par axes d'impact
          </h2>

          {/* Axe Économique */}
          <div>
            <h3 className="text-sm font-bold flex justify-between" style={{ color: COULEURS.teal }}>
              <span>• Axe Économique et Efficacité Budgétaire</span>
              <span>{formatCAD(economique.valeurBruteTotale)} générés</span>
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Le projet démontre une efficacité financière remarquable. La valorisation du travail bénévole (calculée au taux sectoriel de {form.tauxHoraireBenevole} $/h) s'élève à <strong>{formatCAD(economique.valeurBenevole)}</strong>. De plus, l'externalisation de la surveillance citoyenne a permis d'éviter des dépenses institutionnelles de terrain estimées à <strong>{formatCAD(economique.coutTerrainEvite)}</strong> et des frais de traitement en laboratoire accrédité à hauteur de <strong>{formatCAD(economique.coutLaboEvite)}</strong>. Chaque dollar de subvention publique investi a ainsi créé un effet de levier financier de <strong>{economique.levierFinancement.toFixed(2)} ×</strong>.
            </p>
          </div>

          {/* Axe Scientifique */}
          <div>
            <h3 className="text-sm font-bold flex justify-between" style={{ color: COULEURS.vertClair }}>
              <span>• Axe Scientifique et Densité de Surveillance</span>
              <span>Score : {scientifique.scoreScientifique} / 100</span>
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Sur le plan technique, l'intégration de <strong>{form.nombreObservationsValides} observations validées</strong> au domaine public pallie de réels manques de données. Le projet atteint un taux de couverture de <strong>{form.pourcentageZonesNonCouvertes} %</strong> dans des zones historiquement exclues des réseaux d'État. Grâce à un protocole strict affichant un taux de conformité de <strong>{form.tauxConformiteProtocoles} %</strong> (RSVL / SurVol Benthos), les données possèdent une valeur de remplacement publique équivalente à l'effort de <strong>{scientifique.equivalentETPGouvernemental} postes d'ingénieurs/techniciens à temps plein</strong>.
            </p>
          </div>

          {/* Axe Social */}
          <div>
            <h3 className="text-sm font-bold flex justify-between" style={{ color: COULEURS.bleuCiel }}>
              <span>• Axe Social, Éducatif et Engagement Citoyen</span>
              <span>Score : {sociale.scoreSocial} / 100</span>
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Avec un bassin de <strong>{form.nombreParticipants} participants impliqués</strong>, la mobilisation s'ancre durablement grâce à un taux de rétention inter-saison de <strong>{form.tauxRetentionSaison} %</strong>. Les <strong>{form.heuresFormation} heures de formation</strong> délivrées agissent comme un puissant vecteur d'alphabétisation scientifique. Cette montée en compétences se traduit par un sentiment fort d'efficacité citoyenne évalué à <strong>{form.scoreEfficaciteCitoyenne.toFixed(1)} / 5</strong> sur l'échelle de Likert, signe d'une communauté responsabilisée et engagée.
            </p>
          </div>

          {/* Axe Politique */}
          <div>
            <h3 className="text-sm font-bold flex justify-between" style={{ color: COULEURS.vert }}>
              <span>• Axe Politique, Gouvernance et Rayonnement</span>
              <span>Score : {politique.scorePolitique} / 100</span>
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Le projet ne se cantonne pas à la collecte : il influence l'action publique. Les données ont été citées dans <strong>{form.nombreReferencesOfficielle} documents cadres officiels</strong> (Plans Directeurs de l'Eau, politiques municipales) et ont directement orienté <strong>{form.nombreDecisionsInfluencees} décisions réglementaires</strong> locales. L'ancrage institutionnel se matérialise par <strong>{form.nombrePartenariatsFormels} ententes formelles</strong> avec des acteurs régionaux et une présence active sur <strong>{form.nombreInstancesGouvernance} instances de concertation</strong>.
            </p>
          </div>
        </div>

        {/* Tableau récapitulatif des variables */}
        <div className="mt-8">
          <h2 className="text-base font-bold mb-3" style={{ color: COULEURS.marine, fontFamily: 'Syne' }}>
            3. Métriques d'entrée de référence (Inputs)
          </h2>
          <table className="w-full text-left text-[10px] border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-300">
                <th className="p-2">Indicateur source</th>
                <th className="p-2 text-right">Valeur déclarée</th>
                <th className="p-2 text-right">Paramètre de calcul</th>
                <th className="p-2 text-right">Valeur unitaire</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="p-2 font-medium">Bassin de bénévoles formés</td>
                <td className="p-2 text-right font-bold">{form.nombreBenevoles} pers.</td>
                <td className="p-2 text-right">Volume annuel moyen</td>
                <td className="p-2 text-right">{form.heuresParBenevole} h / an</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Campagnes de terrain annuelles</td>
                <td className="p-2 text-right font-bold">{form.nombreSorties} sorties</td>
                <td className="p-2 text-right">Coût estimé remplacement pro</td>
                <td className="p-2 text-right">{form.coutSortieProfessionnelle} $ / sortie</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Données physico-chimiques / biologiques</td>
                <td className="p-2 text-right font-bold">{form.nombreObservationsValides} obs.</td>
                <td className="p-2 text-right">Frais d'analyses labo évités</td>
                <td className="p-2 text-right">{form.coutParametreLabo} $ / param.</td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Financement externe injecté</td>
                <td className="p-2 text-right font-bold">{formatCAD(form.subventionRecue)}</td>
                <td className="p-2 text-right">Frais d'animation & kits</td>
                <td className="p-2 text-right">{formatCAD(form.coutCoordination + form.coutEquipement)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section signatures / Validation */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-[11px] text-slate-500">
          <div>
            <p className="font-bold uppercase text-slate-700">Analyste / Responsable du projet</p>
            <div className="mt-8 border-b border-dashed border-slate-300 h-6" />
            <p className="mt-1">Collectif Eau Québec — Organisation affiliée</p>
          </div>
          <div className="text-right">
            <p className="font-bold uppercase text-slate-700">Validation Méthodologique</p>
            <p className="mt-4 italic">Conforme au modèle d'évaluation multidimensionnel SPE-Eau.</p>
            <p className="text-[10px] mt-1 text-slate-400">Calculs basés sur les données sectorielles Statistique Canada & MELCCFP 2024.</p>
          </div>
        </div>
      </section>
    </>
  );
}
