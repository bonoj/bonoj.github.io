// Run with node and three@0.160.0 installed.
import * as T from 'three';
import {roundedSolid} from '../engine/geometry/solid-operators-v2.mjs';
import {auditGeometry} from '../engine/geometry/mesh-audit.mjs';
const reports=[[1,2,3],[.7,.29,.85],[1.9,.22,1.6],[.02,.02,.02],[.02,2,.04]].map(size=>({size,...auditGeometry(roundedSolid(T,size,.014,5))}));console.log(JSON.stringify(reports,null,2));if(reports.some(r=>!r.closed))process.exitCode=1;
