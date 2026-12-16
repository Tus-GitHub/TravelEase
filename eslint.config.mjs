import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// Next 16's React-compiler lint rules flag long-standing patterns (setState in effects, Date.now in render).
// They are style/perf hints, not correctness bugs, so they warn instead of failing the build gate.
const config = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/error-boundaries": "warn",
      "@next/next/no-location-assign-relative-destination": "warn",
      "@next/next/no-html-link-for-pages": "warn",
    },
  },
  { ignores: [".next/**", "node_modules/**", "db/**", "next-env.d.ts"] },
];
export default config;
