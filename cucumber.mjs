const base = { paths: ["features/**/*.feature"], import: ["features/support/**/*.js", "features/steps/**/*.js"] };
const env = process.env.DEPLOY_ENV; // "staging" or "production" when testing a deployment
const excluded = ["@external"];
if (!env) excluded.push("@deployed");
if (env === "production") excluded.push("@staging");

export default {
  ...base,
  tags: excluded.map((tag) => `not ${tag}`).join(" and "),
  format: ["progress", `html:test-results/cucumber-${env || "local"}.html`],
};
export const external = { ...base, tags: "@external", format: ["progress", "html:test-results/external-links-report.html"] };
