// Semantic rule registry: independent of world vocabulary.
export function composePacks(...packs){const rules=Object.create(null);for(const pack of packs)for(const [key,rule] of Object.entries(pack)){if(typeof rule!=="function"||Object.hasOwn(rules,key))throw Error("invalid or duplicate rule "+key);rules[key]=rule;}return Object.freeze(rules);}
export function interpret(rules,rule,context){if(!Object.hasOwn(rules,rule))throw Error("unknown rule");return rules[rule](context);}
