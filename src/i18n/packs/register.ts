import { registerLang, type Content, type Lang } from '../index';
import type { Dict } from '../en';

export interface Pack {
  dict: Dict;
  content: Content;
}

export function registerPack(l: Lang, p: Pack) {
  registerLang(l, p.dict, p.content);
}
