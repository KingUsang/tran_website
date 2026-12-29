import { $, col, live, isStill, onStill } from './site.js';
import { makeTown } from './town.js';
import { drawBridge } from './bridge-picture.js';

const kit = { live, onStill, isStill, col };
makeTown(null, $('#mini-town-2'), kit);
drawBridge($('#bridge-2'));
