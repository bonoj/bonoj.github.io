// Paid occupation may declare a longer bounded manual work dwell; inherited movement/contact and single causal clock.
import {planHabitationVisit as flat} from './habitation-flat-destination-v3.mjs';
import {planSteppedVisit} from './stepped-contact-motion-v2.mjs';
export {sampleHabitationEntity,habitationSupport,habitationElevation} from './habitation-traversal-motion-v5.mjs';
export const planHabitationVisit=args=>args.access.stairs?planSteppedVisit(args):flat(args);
