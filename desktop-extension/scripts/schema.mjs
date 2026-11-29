import { spec } from "../presets/model.js";
console.log(
  JSON.stringify(
    {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "TigerBeats FX user preset v1",
      type: "object",
      additionalProperties: false,
      required: ["name", "version", "params"],
      properties: {
        version: { const: 1 },
        name: { type: "string", minLength: 1, maxLength: 50 },
        params: {
          type: "object",
          additionalProperties: false,
          properties: Object.fromEntries(
            Object.entries(spec).map(([k, [minimum, maximum, d, step]]) => [
              k,
              {
                type: step === 1 ? "integer" : "number",
                minimum,
                maximum,
                default: d,
              },
            ]),
          ),
        },
      },
    },
    null,
    2,
  ),
);
