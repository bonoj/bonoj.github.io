// Native and visual consumers share the same bounded support handoff pause.
import {portableBehavior} from './animation-prop-contact-v1.mjs';
export function herdBehavior(person,tick){const h=person.herdIntent;if(h?.feedPacket&&tick-h.feedPacket.loadedAt<240||h?.recentFeed&&tick-h.recentFeed.at<240)return null;return portableBehavior(person,tick);}
