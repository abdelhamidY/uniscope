import { createTheme } from "@mantine/core";

export const theme = createTheme({
  primaryColor: "gold",
  defaultRadius: "lg",
  fontFamily: "'Manrope', sans-serif",
  headings: {
    fontFamily: "'Fraunces', serif",
    fontWeight: "700",
  },
  colors: {
    ink: [
      "#edf0f5",
      "#d7deeb",
      "#bcc8da",
      "#9aa9c2",
      "#7c8caa",
      "#627394",
      "#4f5d7c",
      "#3d4961",
      "#273146",
      "#151c2d",
    ],
    gold: [
      "#fbf6de",
      "#f5ebbc",
      "#eddc95",
      "#e5ce6b",
      "#dec149",
      "#c5a72d",
      "#9a821f",
      "#6f5d15",
      "#44380b",
      "#1d1401",
    ],
    sage: [
      "#eef7f6",
      "#d4ece8",
      "#b5ded7",
      "#91d0c6",
      "#6cc2b5",
      "#4db1a3",
      "#39897e",
      "#266259",
      "#143a34",
      "#041412",
    ],
  },
  components: {
    Button: {
      defaultProps: {
        radius: "xl",
      },
    },
    Paper: {
      defaultProps: {
        radius: "xl",
      },
    },
    Badge: {
      defaultProps: {
        radius: "sm",
      },
    },
  },
});
