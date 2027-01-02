// Native and visual consumers use the same delayed local circuit start so the grip
// handoff holds the actual support without jumping to an already-running circuit.
import {portableBehavior} from './animation-prop-contact-v1.mjs';
export function herdBehavior(person,tick){const h=person.herdIntent,b=portableBehavior(person,tick);if(!b||!h)return b;const release=Math.max(h.feedPacket?.loadedAt!=null?h.feedPacket.loadedAt+240:0,h.recentFeed?.at!=null?h.recentFeed.at+240:0);return {...b,lastWorkEnd:Math.max(b.lastWorkEnd??b.daylightStart,release)};}
