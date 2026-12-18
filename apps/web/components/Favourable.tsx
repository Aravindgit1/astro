'use client';
import { COLOUR_HEX, type Traits } from '@astro/engine';
import { VARAS } from '@astro/data';
import { useSettings } from '@/lib/settings';

export function Swatches({ traits }: { traits: Traits }) {
  const { tr } = useSettings();
  return (
    <span className="swatches">
      {traits.colours.map((c) => (
        <span key={c} className="swatch">
          <span className="dot" style={{ background: COLOUR_HEX[c] }} aria-hidden />
          {tr.n('colour', c)}
        </span>
      ))}
    </span>
  );
}

/** Colour, number, direction (and optionally day) for one planet's traits. */
export function TraitsList({ traits, showDay }: { traits: Traits; showDay?: boolean }) {
  const { tr } = useSettings();
  return (
    <dl className="kv">
      {showDay && (
        <>
          <dt>{tr.t('favourableDay')}</dt>
          <dd>{tr.n('vara', VARAS[traits.day])}</dd>
        </>
      )}
      <dt>{tr.t('colour')}</dt>
      <dd>
        <Swatches traits={traits} />
      </dd>
      <dt>{tr.t('number')}</dt>
      <dd>{traits.number}</dd>
      <dt>{tr.t('direction')}</dt>
      <dd>{tr.n('direction', traits.direction)}</dd>
    </dl>
  );
}
