import { useId, useState } from "react";

type Lang = "en" | "es";

type PairDatum = {
  key: string;
  label: { en: string; es: string };
  cosine: number;
  euclidean: number;
  kind: "good" | "trap" | "neutral";
  note: { en: string; es: string };
  textA: string;
  textB: string;
  takeaway: { en: string; es: string };
};

const PAIRS: readonly PairDatum[] = [
  {
    key: "G",
    label: { en: "G · Near duplicate", es: "G · Casi duplicado" },
    cosine: 0.9928,
    euclidean: 0.1202,
    kind: "neutral",
    note: {
      en: "Full article (2,058 chars) vs minus last paragraph (1,732 chars)",
      es: "Artículo entero (2.058 chars) vs sin el último párrafo (1.732 chars)",
    },
    textA: "Independent developer CCORE has released an early... (2,058 chars)",
    textB: "Independent developer CCORE has released an early... (1,732 chars)",
    takeaway: {
      en: "Small deletions barely shift a pooled 4,096-dimensional vector.",
      es: "Quitar un párrafo final apenas mueve un vector promediado de 4.096 dimensiones.",
    },
  },
  {
    key: "B",
    label: { en: "B · English ↔ Spanish", es: "B · Inglés ↔ Español" },
    cosine: 0.9592,
    euclidean: 0.2856,
    kind: "good",
    note: {
      en: "Cross-lingual match without translation",
      es: "Cruce de idioma nativo sin traducir",
    },
    textA: "I set up pgvector in my database",
    textB: "Configuré pgvector en mi base de datos",
    takeaway: {
      en: "Sources saved in English can be queried in Spanish directly.",
      es: "Permite guardar fuentes en inglés y consultarlas en español directamente.",
    },
  },
  {
    key: "C",
    label: { en: "C · Opposite negation", es: "C · Negación opuesta" },
    cosine: 0.907,
    euclidean: 0.4312,
    kind: "trap",
    note: {
      en: "Opposite meaning outranks true paraphrase (0.8521)",
      es: "Significado opuesto supera a la paráfrasis real (0.8521)",
    },
    textA: "Me gusta usar pgvector",
    textB: "No me gusta usar pgvector",
    takeaway: {
      en: "Cosine captures shared topic, not polarity—entering top-k ahead of valid paraphrases.",
      es: "El coseno mide tema compartido, no polaridad lógica: entra al top-k antes que una paráfrasis válida.",
    },
  },
  {
    key: "E",
    label: { en: "E · Different error/port", es: "E · Otro error y puerto" },
    cosine: 0.861,
    euclidean: 0.5273,
    kind: "trap",
    note: {
      en: "Port 5432 vs 5433 outranks true paraphrase (0.8521)",
      es: "Puerto 5432 vs 5433 supera a la paráfrasis real (0.8521)",
    },
    textA: "Error ECONNRESET en el puerto 5432",
    textB: "Error ETIMEDOUT en el puerto 5433",
    takeaway: {
      en: "Exact error codes and port numbers require SQL filters or lexical search alongside vectors.",
      es: "Códigos de error y puertos exactos exigen filtros SQL o búsqueda léxica además del vector.",
    },
  },
  {
    key: "A",
    label: { en: "A · True paraphrase", es: "A · Paráfrasis verdadera" },
    cosine: 0.8521,
    euclidean: 0.5439,
    kind: "good",
    note: {
      en: "Same meaning with different words (missed if k ≤ 4)",
      es: "Misma idea con otras palabras (queda fuera si k ≤ 4)",
    },
    textA: "Configuré pgvector en mi base de datos",
    textB: "Instalé la extensión de vectores en Postgres",
    takeaway: {
      en: "With k ≤ 4, this valid answer is pushed out of the candidate set by C and E.",
      es: "Con k ≤ 4, esta respuesta válida queda expulsada del conjunto candidato por C y E.",
    },
  },
  {
    key: "D",
    label: { en: "D · Different date", es: "D · Otra fecha" },
    cosine: 0.7925,
    euclidean: 0.6442,
    kind: "neutral",
    note: {
      en: "Different day and month still scores 0.7925",
      es: "Distinto día y mes sigue puntuando 0.7925",
    },
    textA: "La reunión es el 12 de octubre",
    textB: "La reunión es el 21 de noviembre",
    takeaway: {
      en: "Temporal constraints belong in Postgres WHERE clauses, not vector distance.",
      es: "Las restricciones de fecha pertenecen a cláusulas WHERE en Postgres, no a distancia vectorial.",
    },
  },
  {
    key: "F",
    label: { en: "F · Unrelated baseline", es: "F · Suelo sin relación" },
    cosine: 0.4175,
    euclidean: 1.0793,
    kind: "neutral",
    note: {
      en: "Unrelated texts sit around 0.42, not 0.00",
      es: "Textos sin relación caen en ~0.42, no en 0.00",
    },
    textA: "Configuré pgvector en mi base de datos",
    textB: "Receta de tortilla de patatas",
    takeaway: {
      en: "Calibrates the scale: 0.42 already represents unrelated content in qwen3-embedding.",
      es: "Calibra la escala: en qwen3-embedding, 0.42 ya representa contenido sin relación.",
    },
  },
];

export function EmbeddingLab({ lang = "en" }: { lang?: Lang }) {
  const [filter, setFilter] = useState<"all" | "traps">("all");
  const [topK, setTopK] = useState<number>(4);
  const [selectedKey, setSelectedKey] = useState<string>("C");
  const sliderId = useId();
  const drawerId = useId();

  const visiblePairs =
    filter === "traps"
      ? PAIRS.filter((p) => p.kind === "trap" || p.key === "A")
      : PAIRS;

  const active = PAIRS.find((p) => p.key === selectedKey) ?? PAIRS[0];

  const t =
    lang === "es"
      ? {
          badge: "Isla React + Astro",
          all: "Todos (7)",
          traps: "Falsos positivos vs paráfrasis",
          simLabel: "Simular corte en Postgres (LIMIT k):",
          missed: `Con k=${topK}, la paráfrasis real (#5) queda FUERA y entran 2 falsos positivos.`,
          included: `Con k=${topK}, la paráfrasis (#5) entra junto con 2 falsos positivos que hay que filtrar.`,
          open: "● abierto",
          inspect: "inspeccionar ↗",
          selectedHeader: `Par ${active.key} · Coseno = ${active.cosine.toFixed(4)} · Euclídea = ${active.euclidean.toFixed(4)}`,
          takeawayLabel: "Lectura de ingeniería:",
          caption:
            "Fig. 1 — Mueve el control top-k o pulsa cualquier fila para inspeccionar los textos medidos en qwen3-embedding (commit 8707d08, 3 repeticiones, variación máxima ≤ 0.0020).",
        }
      : {
          badge: "React + Astro Island",
          all: "All pairs (7)",
          traps: "False positives vs paraphrase",
          simLabel: "Simulate Postgres cutoff (LIMIT k):",
          missed: `At k=${topK}, true paraphrase (#5) is MISSED while 2 false positives enter.`,
          included: `At k=${topK}, true paraphrase (#5) enters alongside 2 false positives to filter.`,
          open: "● open",
          inspect: "inspect ↗",
          selectedHeader: `Pair ${active.key} · Cosine = ${active.cosine.toFixed(4)} · Euclidean = ${active.euclidean.toFixed(4)}`,
          takeawayLabel: "Engineering reading:",
          caption:
            "Fig. 1 — Adjust top-k or click any row to inspect the exact strings measured on qwen3-embedding (commit 8707d08, 3 runs, max spread ≤ 0.0020).",
        };

  return (
    <figure className="island-lab" data-testid="embedding-lab">
      <div className="island-lab__toolbar">
        <div className="island-lab__badge-row">
          <span className="live-pill">
            <span className="live-dot" aria-hidden="true" />
            {t.badge}
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)" }}>
            qwen3-embedding · 4,096 dims
          </span>
        </div>

        <div className="seg-control" role="group" aria-label="Filter pairs">
          <button
            type="button"
            className="seg-btn"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            {t.all}
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={filter === "traps"}
            onClick={() => setFilter("traps")}
          >
            {t.traps}
          </button>
        </div>
      </div>

      <div className="topk-control">
        <label htmlFor={sliderId}>{t.simLabel}</label>
        <div className="topk-slider-wrap">
          <span>
            top-k = <strong>{topK}</strong>
          </span>
          <input
            id={sliderId}
            type="range"
            min={1}
            max={7}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
          />
          <span
            aria-live="polite"
            style={{
              color: topK < 5 ? "var(--color-clay)" : "var(--color-mineral)",
              fontWeight: 500,
            }}
          >
            {topK < 5 ? t.missed : t.included}
          </span>
        </div>
      </div>

      <div className="pair-list">
        {visiblePairs.map((pair) => {
          const rank = PAIRS.findIndex((item) => item.key === pair.key) + 1;
          const inTopK = rank <= topK;
          const isSelected = selectedKey === pair.key;
          const classes = [
            "pair-btn",
            pair.kind === "trap" ? "is-trap" : "",
            pair.kind === "good" ? "is-good" : "",
            !inTopK && filter === "all" ? "is-dimmed" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={pair.key}
              type="button"
              className={classes}
              aria-expanded={isSelected}
              aria-controls={drawerId}
              onClick={() => setSelectedKey(pair.key)}
            >
              <span className="pair-rank">#{rank}</span>
              <span className="pair-title" style={{ fontWeight: 500 }}>
                {pair.label[lang]}
              </span>
              <span className="pair-bar-col">
                <span className="bar-rail" style={{ display: "block" }}>
                  <span
                    className="bar-ink"
                    style={{ display: "block", width: `${(pair.cosine * 100).toFixed(1)}%` }}
                  />
                </span>
                <span className="pair-note">{pair.note[lang]}</span>
              </span>
              <span className="pair-score">
                <span>{pair.cosine.toFixed(4)}</span>
                <span className="pair-score__hint">{isSelected ? t.open : t.inspect}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div id={drawerId} className="inspector-drawer" role="region" aria-live="polite">
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-xs)",
            textTransform: "uppercase",
            color: "var(--color-ink-tertiary)",
          }}
        >
          {t.selectedHeader}
        </div>
        <div className="inspector-grid">
          <div className="inspector-card">
            <strong>Text A:</strong> &ldquo;{active.textA}&rdquo;
          </div>
          <div className="inspector-card">
            <strong>Text B:</strong> &ldquo;{active.textB}&rdquo;
          </div>
        </div>
        <div>
          <strong>{t.takeawayLabel}</strong> {active.takeaway[lang]}
        </div>
      </div>

      <figcaption className="fig-caption">{t.caption}</figcaption>
    </figure>
  );
}
