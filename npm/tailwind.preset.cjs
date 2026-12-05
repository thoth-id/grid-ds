/** Tailwind v3 preset for Grid. Load grid.css (or tokens.css) in your global stylesheet. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    "colors": {
      "transparent": "transparent",
      "current": "currentColor",
      "bg": "var(--bg)",
      "surface": "var(--surface)",
      "surface-hover": "var(--surface-hover)",
      "surface-pressed": "var(--surface-pressed)",
      "line": "var(--line)",
      "line-strong": "var(--line-strong)",
      "ink": "var(--ink)",
      "ink-muted": "var(--ink-muted)",
      "ink-subtle": "var(--ink-subtle)",
      "primary": "var(--primary)",
      "primary-hover": "var(--primary-hover)",
      "on-primary": "var(--on-primary)",
      "focus": "var(--focus)",
      "info": "var(--info)",
      "info-bg": "var(--info-bg)",
      "success": "var(--success)",
      "success-bg": "var(--success-bg)",
      "warning": "var(--warning)",
      "warning-bg": "var(--warning-bg)",
      "danger": "var(--danger)",
      "danger-hover": "var(--danger-hover)",
      "on-danger": "var(--on-danger)",
      "danger-bg": "var(--danger-bg)",
      "scrim": "var(--scrim)"
    },
    "borderRadius": {
      "none": "0px",
      "DEFAULT": "0px",
      "round": "9999px"
    },
    "boxShadow": {
      "none": "none",
      "pop": "var(--shadow-pop)"
    },
    "fontFamily": {
      "sans": [
        "var(--font-sans)"
      ],
      "mono": [
        "var(--font-mono)"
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
        "control-sm": "var(--control-sm)",
        "control-md": "var(--control-md)",
        "control-lg": "var(--control-lg)"
      },
      "minHeight": {
        "control-sm": "var(--control-sm)",
        "control-md": "var(--control-md)",
        "control-lg": "var(--control-lg)"
      }
    }
  },
};
