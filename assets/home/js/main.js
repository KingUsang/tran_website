import { $, col, live, isStill, onStill } from './site.js';
import { makeTown } from './town.js';

/* the cartoon street */
const TOWN_MOVES = false; // paused while we check phone speed; set to true to bring the movement back
makeTown($('#street'), null, TOWN_MOVES ? { live, onStill, isStill, col } : { live() {}, onStill: [], isStill: () => false, col });
