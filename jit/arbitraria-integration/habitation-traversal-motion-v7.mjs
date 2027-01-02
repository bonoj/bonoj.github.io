// General paid ramp amount and work-facing destinations; prior contact sampling unchanged.
import {planHabitationVisit as flat} from './habitation-flat-destination-v2.mjs';
import {planSteppedVisit} from './stepped-contact-motion-v2.mjs';
export {sampleHabitationEntity,habitationSupport,habitationElevation} from './habitation-traversal-motion-v5.mjs';
export const planHabitationVisit=args=>args.access.stairs?planSteppedVisit(args):flat(args);
