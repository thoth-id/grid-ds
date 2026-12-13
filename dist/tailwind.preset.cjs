/** Tailwind v3 preset for Grid. Load grid.css (or tokens.css) in your global stylesheet. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    "colors": {
      "transparent": "transparent",
      "current": "currentColor",
      "bg": "var(--gds-bg)",
      "surface": "var(--gds-surface)",
      "surface-hover": "var(--gds-surface-hover)",
      "surface-pressed": "var(--gds-surface-pressed)",
      "line": "var(--gds-line)",
      "line-strong": "var(--gds-line-strong)",
      "ink": "var(--gds-ink)",
      "ink-muted": "var(--gds-ink-muted)",
      "ink-subtle": "var(--gds-ink-subtle)",
      "primary": "var(--gds-primary)",
      "primary-hover": "var(--gds-primary-hover)",
      "on-primary": "var(--gds-on-primary)",
      "focus": "var(--gds-focus)",
      "info": "var(--gds-info)",
      "info-bg": "var(--gds-info-bg)",
      "success": "var(--gds-success)",
      "success-bg": "var(--gds-success-bg)",
      "warning": "var(--gds-warning)",
      "warning-bg": "var(--gds-warning-bg)",
      "danger": "var(--gds-danger)",
      "danger-hover": "var(--gds-danger-hover)",
      "on-danger": "var(--gds-on-danger)",
      "danger-bg": "var(--gds-danger-bg)",
      "scrim": "var(--gds-scrim)"
    },
    "borderRadius": {
      "none": "0px",
      "DEFAULT": "0px",
      "round": "9999px"
    },
    "boxShadow": {
      "none": "none",
      "pop": "var(--gds-shadow-pop)"
    },
    "fontFamily": {
      "sans": [
        "var(--gds-font-sans)"
      ],
      "mono": [
        "var(--gds-font-mono)"
      ]
    },
    "fontSize": {
      "display": [
        "48px",
        {
          "lineHeight": "52px",
          "fontWeight": "600",
          "letterSpacing": "-0.96px"
        }
      ],
      "h1": [
        "28px",
        {
          "lineHeight": "34px",
          "fontWeight": "600",
          "letterSpacing": "-0.28px"
        }
      ],
      "h2": [
        "20px",
        {
          "lineHeight": "28px",
          "fontWeight": "600"
        }
      ],
      "h3": [
        "16px",
        {
          "lineHeight": "24px",
          "fontWeight": "600"
        }
      ],
      "body-lg": [
        "16px",
        {
          "lineHeight": "24px",
          "fontWeight": "400"
        }
      ],
      "body": [
        "14px",
        {
          "lineHeight": "20px",
          "fontWeight": "400"
        }
      ],
      "label": [
        "13px",
        {
          "lineHeight": "16px",
          "fontWeight": "500"
        }
      ],
      "caption": [
        "12px",
        {
          "lineHeight": "16px",
          "fontWeight": "400"
        }
      ],
      "numeric": [
        "13px",
        {
          "lineHeight": "20px",
          "fontWeight": "400"
        }
      ]
    },
    "extend": {
      "height": {
        "control-sm": "var(--gds-control-sm)",
        "control-md": "var(--gds-control-md)",
        "control-lg": "var(--gds-control-lg)"
      },
      "minHeight": {
        "control-sm": "var(--gds-control-sm)",
        "control-md": "var(--gds-control-md)",
        "control-lg": "var(--gds-control-lg)"
      }
    }
  },
};
