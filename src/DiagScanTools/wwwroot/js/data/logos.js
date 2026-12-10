// Gerado por tools/install_logos.py — não edite à mão.
// Logos das marcas, embutidas no app (funcionam offline). Fonte de cada arquivo: Wikimedia Commons (ver CREDITS).
// As marcas pertencem aos respectivos donos; são usadas só para identificar a marca de cada documento.
import { slug } from './catalog.js';

const FILES = {
 "agrale": "agrale.svg",
 "bomag": "bomag.svg",
 "bosch": "bosch.svg",
 "case": "case.png",
 "caterpillar": "caterpillar.svg",
 "cummins": "cummins.svg",
 "daf": "daf.svg",
 "doosan": "doosan.svg",
 "dynapac": "dynapac.svg",
 "eaton": "eaton.svg",
 "ford": "ford.svg",
 "hamm-wirtgen": "hamm-wirtgen.svg",
 "hyster": "hyster.svg",
 "hyundai": "hyundai.svg",
 "international-maxion": "international-maxion.svg",
 "iveco": "iveco.svg",
 "jcb": "jcb.svg",
 "john-deere": "john-deere.png",
 "komatsu": "komatsu.svg",
 "kubota": "kubota.svg",
 "liebherr": "liebherr.svg",
 "liugong": "liugong.svg",
 "manitou": "manitou.svg",
 "mercedes-benz": "mercedes-benz.svg",
 "mitsubishi": "mitsubishi.svg",
 "mwm": "mwm.svg",
 "new-holland": "new-holland.png",
 "sandvik": "sandvik.svg",
 "sany": "sany.svg",
 "toyota": "toyota.svg",
 "valtra": "valtra.png",
 "volvo": "volvo.svg",
 "vw-man": "vw-man.svg",
 "wabco-knorr": "wabco-knorr.png",
 "xcmg": "xcmg.svg",
 "zf": "zf.svg"
};
const ALIASES = {"man": "vw-man", "vw": "vw-man", "yale": "hyster", "toyota-empilhadeiras": "toyota"};
export const CREDITS = {
 "agrale": "https://commons.wikimedia.org/wiki/File:Agrale.svg",
 "bomag": "https://commons.wikimedia.org/wiki/File:BOMAG_logo.svg",
 "bosch": "https://commons.wikimedia.org/wiki/File:Bosch-Logo.svg",
 "case": "https://commons.wikimedia.org/wiki/File:Logo_Case_IH.png",
 "caterpillar": "https://commons.wikimedia.org/wiki/File:Caterpillar_logo.svg",
 "cummins": "https://commons.wikimedia.org/wiki/File:Cummins_logo.svg",
 "daf": "https://commons.wikimedia.org/wiki/File:DAF_logo.svg",
 "doosan": "https://commons.wikimedia.org/wiki/File:Doosan_logo.svg",
 "dynapac": "https://commons.wikimedia.org/wiki/File:Dynapac_logo.svg",
 "eaton": "https://commons.wikimedia.org/wiki/File:Eaton_Corporation_Logo.svg",
 "ford": "https://commons.wikimedia.org/wiki/File:Ford_logo_flat.svg",
 "hamm-wirtgen": "https://commons.wikimedia.org/wiki/File:Logo_Wirtgen_Group.svg",
 "hyster": "https://commons.wikimedia.org/wiki/File:Hyster-Yale.svg",
 "hyundai": "https://commons.wikimedia.org/wiki/File:Hyundai_Motor_Company_logo.svg",
 "international-maxion": "https://commons.wikimedia.org/wiki/File:Navistar_International_logo.svg",
 "iveco": "https://commons.wikimedia.org/wiki/File:Iveco_Logo_2023.svg",
 "jcb": "https://commons.wikimedia.org/wiki/File:JCB_logo.svg",
 "john-deere": "https://commons.wikimedia.org/wiki/File:John_Deere_text_only.png",
 "komatsu": "https://commons.wikimedia.org/wiki/File:Komatsu_company_logos.svg",
 "kubota": "https://commons.wikimedia.org/wiki/File:Kubota-Logo.svg",
 "liebherr": "https://commons.wikimedia.org/wiki/File:Liebherr-Logo.svg",
 "liugong": "https://commons.wikimedia.org/wiki/File:LiuGong_logo.svg",
 "manitou": "https://commons.wikimedia.org/wiki/File:Manitou_Group_Logo.svg",
 "mercedes-benz": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Logo_2010.svg",
 "mitsubishi": "https://commons.wikimedia.org/wiki/File:MitsubishiFUSO.svg",
 "mwm": "https://commons.wikimedia.org/wiki/File:MWM_%28Brazil%29_logo.svg",
 "new-holland": "https://commons.wikimedia.org/wiki/File:New_Holland_Logo_2023.png",
 "sandvik": "https://commons.wikimedia.org/wiki/File:SANDVIK.svg",
 "sany": "https://commons.wikimedia.org/wiki/File:SANY_Group_logo.svg",
 "toyota": "https://commons.wikimedia.org/wiki/File:Toyota.svg",
 "valtra": "https://commons.wikimedia.org/wiki/File:Valtra_Logo_Black_Outline_RGB.png",
 "volvo": "https://commons.wikimedia.org/wiki/File:Volvo-Iron-Mark-Black.svg",
 "vw-man": "https://commons.wikimedia.org/wiki/File:MAN_Truck_%26_Bus_-_Logo.svg",
 "wabco-knorr": "https://commons.wikimedia.org/wiki/File:ZF_Wabco.png",
 "xcmg": "https://commons.wikimedia.org/wiki/File:XCMG_logo.svg",
 "zf": "https://commons.wikimedia.org/wiki/File:ZF_logo_STD_Blue_3CC.svg"
};

/** Arquivo da logo de uma marca ("VW / MAN", "MAN", "Scania"…) ou null. */
export function logoOf(name) {
  const s = slug(name);
  return FILES[s] || FILES[ALIASES[s]] || null;
}
