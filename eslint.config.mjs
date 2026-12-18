import next from "eslint-config-next";

const config = [{ ignores: [".next/", "coverage/", "reports/", "next-env.d.ts"] }, ...next];

export default config;
