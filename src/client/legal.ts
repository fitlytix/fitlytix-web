// The list of sections is folded away on a phone and open beside the text on a wide screen.
import { need } from './dom.ts';

const list = need<HTMLDetailsElement>('.toc'), wide = matchMedia('(min-width: 980px)');
const fit = (): void => { list.open = wide.matches; };
wide.addEventListener('change', fit);
fit();
