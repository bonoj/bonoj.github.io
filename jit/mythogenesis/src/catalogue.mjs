// Audited catalogue of trusted built-in implementations; no arbitrary module paths.
export const domains=Object.freeze([
  {
    "id": "agency-commons",
    "implementationSet": "epistemic-agency/1",
    "module": "agency",
    "registry": "agencyRegistry",
    "packet": "agencyPacket",
    "verify": "verifyAgencyPacket",
    "packetModule": "agency"
  },
  {
    "id": "collective-commons",
    "implementationSet": "collective-choice/1",
    "module": "collective",
    "registry": "collectiveRegistry",
    "packet": "collectivePacket",
    "verify": "verifyCollectivePacket",
    "packetModule": "collective"
  },
  {
    "id": "contract-commons",
    "implementationSet": "epistemic-contract/1",
    "module": "contracts",
    "registry": "contractRegistry",
    "packet": "contractPacket",
    "verify": "verifyContractPacket",
    "packetModule": "contracts"
  },
  {
    "id": "credence-commons",
    "implementationSet": "contact-calibrated-trust/1",
    "module": "trust",
    "registry": "trustRegistry",
    "packet": "trustPacket",
    "verify": "verifyTrustPacket",
    "packetModule": "trust"
  },
  {
    "id": "credit-commons",
    "implementationSet": "epistemic-credit/1",
    "module": "credit",
    "registry": "creditRegistry",
    "packet": "creditPacket",
    "verify": "verifyCreditPacket",
    "packetModule": "credit"
  },
  {
    "id": "discordant-commons",
    "implementationSet": "epistemic-consequences/1",
    "module": "consequences",
    "registry": "consequencesRegistry",
    "packet": "actorPacket",
    "verify": "verifyActorPacket",
    "packetModule": "consequences"
  },
  {
    "id": "distributed-evidence-commons",
    "implementationSet": "institution-distributed-evidence/1",
    "module": "institution-distributed-evidence",
    "registry": "distributedRegistry",
    "packet": "distributedPacket",
    "verify": "verifyDistributedPacket",
    "packetModule": "institution-distributed-evidence"
  },
  {
    "id": "echo-commons",
    "implementationSet": "lineage-adjudication/1",
    "module": "lineage",
    "registry": "lineageRegistry",
    "packet": "decisionPacket",
    "verify": "verifyDecisionPacket",
    "packetModule": "adjudication"
  },
  {
    "id": "enduring-commons",
    "implementationSet": "relationship-economics/1",
    "module": "relationship-policy",
    "registry": "economicRegistry"
  },
  {
    "id": "epistemic-value-commons",
    "implementationSet": "institution-epistemic-value/1",
    "module": "institution-epistemic-value",
    "registry": "epistemicValueRegistry",
    "packet": "epistemicValuePacket",
    "verify": "verifyEpistemicValuePacket",
    "packetModule": "institution-epistemic-value"
  },
  {
    "id": "evidentiary-coverage-commons",
    "implementationSet": "institution-evidentiary-coverage/1",
    "module": "institution-evidentiary-coverage",
    "registry": "coverageRegistry",
    "packet": "coveragePacket",
    "verify": "verifyCoveragePacket",
    "packetModule": "institution-evidentiary-coverage"
  },
  {
    "id": "growing-commons",
    "implementationSet": "adaptive-graph/1",
    "module": "morphogenesis",
    "registry": "adaptiveRegistry"
  },
  {
    "id": "inquiry-commons",
    "implementationSet": "epistemic-restraint/1",
    "module": "inquiry",
    "registry": "inquiryRegistry",
    "packet": "inquiryPacket",
    "verify": "verifyInquiryPacket",
    "packetModule": "inquiry"
  },
  {
    "id": "institution-commons",
    "implementationSet": "relational-institution/1",
    "module": "institutions",
    "registry": "institutionRegistry",
    "packet": "institutionPacket",
    "verify": "verifyInstitutionPacket",
    "packetModule": "institutions"
  },
  {
    "id": "institutional-inquiry-commons",
    "implementationSet": "institution-inquiry/1",
    "module": "institution-inquiry",
    "registry": "inquiryRegistry",
    "packet": "inquiryPacket",
    "verify": "verifyInquiryPacket",
    "packetModule": "institution-inquiry"
  },
  {
    "id": "judgment-commons",
    "implementationSet": "adjudication/1",
    "module": "adjudication",
    "registry": "adjudicationRegistry",
    "packet": "decisionPacket",
    "verify": "verifyDecisionPacket",
    "packetModule": "adjudication"
  },
  {
    "id": "labor-commons",
    "implementationSet": "epistemic-labor/1",
    "module": "labor",
    "registry": "laborRegistry",
    "packet": "laborPacket",
    "verify": "verifyLaborPacket",
    "packetModule": "labor"
  },
  {
    "id": "lichen-caravan",
    "implementationSet": "stock-propagation/1",
    "module": "network",
    "registry": "registryFor"
  },
  {
    "id": "memory-commons",
    "implementationSet": "institution-memory/1",
    "module": "institution-memory",
    "registry": "memoryRegistry",
    "packet": "memoryPacket",
    "verify": "verifyMemoryPacket",
    "packetModule": "institution-memory"
  },
  {
    "id": "obligation-commons",
    "implementationSet": "persistent-obligation/1",
    "module": "obligations",
    "registry": "obligationRegistry",
    "packet": "obligationPacket",
    "verify": "verifyObligationPacket",
    "packetModule": "obligations"
  },
  {
    "id": "reciprocal-commons",
    "implementationSet": "reciprocal-epistemic-exchange/1",
    "module": "reciprocal",
    "registry": "reciprocalRegistry",
    "packet": "reciprocalPacket",
    "verify": "verifyReciprocalPacket",
    "packetModule": "reciprocal"
  },
  {
    "id": "reciprocity-commons",
    "implementationSet": "institution-reciprocity/1",
    "module": "institution-reciprocity",
    "registry": "reciprocityRegistry",
    "packet": "reciprocityPacket",
    "verify": "verifyReciprocityPacket",
    "packetModule": "institution-reciprocity"
  },
  {
    "id": "rediscovery-commons",
    "implementationSet": "rediscovery/1",
    "module": "discovery",
    "registry": "discoveryRegistry"
  },
  {
    "id": "relational-routing-commons",
    "implementationSet": "institution-relational-routing/1",
    "module": "institution-relational-routing",
    "registry": "routingRegistry",
    "packet": "routingPacket",
    "verify": "verifyRoutingPacket",
    "packetModule": "institution-relational-routing"
  },
  {
    "id": "relay-commons",
    "implementationSet": "heterogeneous-graph/1",
    "module": "graph",
    "registry": "graphRegistry"
  },
  {
    "id": "reliability-commons",
    "implementationSet": "institution-reliability/1",
    "module": "institution-reliability",
    "registry": "reliabilityRegistry",
    "packet": "reliabilityPacket",
    "verify": "verifyReliabilityPacket",
    "packetModule": "institution-reliability"
  },
  {
    "id": "signal-archipelago",
    "implementationSet": "signal-archipelago-js/1",
    "module": "archipelago",
    "registry": "archipelagoRegistry"
  },
  {
    "id": "situated-commons",
    "implementationSet": "situated-epistemic-choice/1",
    "module": "situated",
    "registry": "situatedRegistry",
    "packet": "situatedPacket",
    "verify": "verifySituatedPacket",
    "packetModule": "situated"
  },
  {
    "id": "succession-commons",
    "implementationSet": "institution-succession/1",
    "module": "succession",
    "registry": "successionRegistry",
    "packet": "successionPacket",
    "verify": "verifySuccessionPacket",
    "packetModule": "succession"
  },
  {
    "id": "temporal-commons",
    "implementationSet": "temporal-institution/1",
    "module": "temporal",
    "registry": "temporalRegistry",
    "packet": "temporalPacket",
    "verify": "verifyTemporalPacket",
    "packetModule": "temporal"
  },
  {
    "id": "unmapped-commons",
    "implementationSet": "epistemic-topology/1",
    "module": "epistemic",
    "registry": "epistemicRegistry"
  },
  {
    "id": "valuation-commons",
    "implementationSet": "consequential-valuation/1",
    "module": "valuation",
    "registry": "valuationRegistry",
    "packet": "valuationPacket",
    "verify": "verifyValuationPacket",
    "packetModule": "valuation"
  }
].map(Object.freeze));
export const civilizations=Object.freeze([
 {id:"civilization",version:"0.9.0",module:"engine",status:"verified baseline"},
 {id:"continuity",version:"0.10.0-continuity",module:"engine-continuity",status:"experimental; superseded design"},
 {id:"inhabited",version:"0.11.0-inhabited",module:"engine-inhabited",status:"candidate; full verification outstanding"}
].map(Object.freeze));
