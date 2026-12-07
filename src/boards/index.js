import '../styles/boards.css'
import Tel, { TEL_W, TEL_H } from './Tel.jsx'
import Str, { STR_W, STR_H } from './Str.jsx'
import Mdi, { MDI_W, MDI_H } from './Mdi.jsx'
import Drd, { DRD_W, DRD_H } from './Drd.jsx'

/* The four drawn boards, in board units (pixels of each board's Altium layout screenshot). */
export const BOARDS = {
  tel: { Comp: Tel, w: TEL_W, h: TEL_H },
  str: { Comp: Str, w: STR_W, h: STR_H },
  mdi: { Comp: Mdi, w: MDI_W, h: MDI_H },
  drd: { Comp: Drd, w: DRD_W, h: DRD_H },
}

export { Tel, Str, Mdi, Drd }
