// Every language, for pre-rendering (src/entry-server.tsx).
import { registerExtra } from '../extra';
import { registerPack } from './register';
import es from './es';
import esExtra from '../extra-es';
import pt from './pt';
import ptExtra from '../extra-pt';
import de from './de';
import deExtra from '../extra-de';
import nl from './nl';
import nlExtra from '../extra-nl';
import it from './it';
import itExtra from '../extra-it';
import fr from './fr';
import frExtra from '../extra-fr';

const ALL = { es, pt, de, nl, it, fr };
const EXTRAS = { es: esExtra, pt: ptExtra, de: deExtra, nl: nlExtra, it: itExtra, fr: frExtra };
for (const l of Object.keys(ALL) as (keyof typeof ALL)[]) {
  registerPack(l, ALL[l]);
  registerExtra(l, EXTRAS[l]);
}
