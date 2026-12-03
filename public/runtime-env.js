// Runtime overrides for REACT_* environment variables, read by care.config.ts.
// Deployments replace this file to change settings without a rebuild (see
// docs/runtime-configuration.md). Keys set here override the build's values;
// AIIMS-CARE sets its title, logo and the vg_care_ai "Generate from PDF" flag.
// The installed-app (PWA) name comes from the build-time REACT_APP_TITLE only.
window.__CARE_RUNTIME_ENV__ = {
  REACT_APP_TITLE: "AIIMS-CARE",
  REACT_VG_AI_DRAFT: "true",
  REACT_MAIN_LOGO: JSON.stringify({
    light: `${window.location.origin}/images/aiims_logo.png`,
    dark: `${window.location.origin}/images/aiims_logo.png`,
  }),
};
