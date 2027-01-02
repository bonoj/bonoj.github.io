// Generic destination/heading selection extends existing paid subcell admission. Existing sampling/contacts are unchanged.
import {planHabitationVisit as flat} from './habitation-flat-destination-v1.mjs';
import {planSteppedVisit} from './stepped-contact-motion-v2.mjs';
export {sampleHabitationEntity,habitationSupport,habitationElevation} from './habitation-traversal-motion-v5.mjs';
export const planHabitationVisit=args=>args.access.stairs?planSteppedVisit(args):flat(args);
