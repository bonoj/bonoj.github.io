# UXE — Five cities, public signals

[Page](https://bonoj.github.io/jit/uxe/) · [Source](index.html)

Austin, San Francisco, Los Angeles, New York City and Pittsburgh, selectable pins and city cards on a contiguous-US map. Local clocks, Open-Meteo modeled weather (Fahrenheit, mph), local newsroom headlines, publisher links, snapshot dates, and runtime 👁 JSON.

Scaffolding inherited from [Lattice](../lattice/README.md), exact source blob bd8b496843fae5abf5d81a4b1c667038e6d7be43: dark mobile layout, single bounded transport governor (two concurrent, one per host, pacing, dedup, cache, retries, timeout, streamed body size), explicit provenance, eye. No changes to Lattice or root. Map data US Atlas states-10m via jsDelivr; schematic fallback labeled. No location collection, credentials, third-party proxy or backend. News direct publisher RSS where allowed; fallback selected paraphrased headlines from Mission Local, KUT, WESA, LAist and Gothamist, dated December 8 2026, never marked live. RSS CORS and actual browser execution not yet observed. Refresh respects cooldown; no recurring external jobs or new publisher. Source parse/readback verified; Pages/public and provider status separate.

Build marker uxe-20261208-c. Use existing Pages route, preserve unrelated experiments. 
