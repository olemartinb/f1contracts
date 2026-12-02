// Every language, for pre-rendering (src/entry-server.tsx).
import { registerPack } from './register';
import es from './es';
import pt from './pt';
import de from './de';
import nl from './nl';
import it from './it';
import fr from './fr';

const ALL = { es, pt, de, nl, it, fr };
for (const l of Object.keys(ALL) as (keyof typeof ALL)[]) registerPack(l, ALL[l]);
