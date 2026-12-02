import { registerLang, type Content, type Lang } from '../index';
import { registerExtra } from '../extra';
import type { Dict } from '../en';
import type { ExtraDict } from '../extra-en';

export interface Pack {
  dict: Dict;
  content: Content;
  extra: ExtraDict;
}

export function registerPack(l: Lang, p: Pack) {
  registerLang(l, p.dict, p.content);
  registerExtra(l, p.extra);
}
