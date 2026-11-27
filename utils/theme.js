// Tema base retro para la app
// Provee tokens de color, radios, espaciados y utilidades de estilo

export const theme = {
  colors: {
    // Base neobrutalista + Super Mario: fondo crema cálido de alto contraste
    background: "#FFF8E7",
    surface: "#FFFFFF",
    surfaceAlt: "#FFFDF7",
    surfaceElevated: "#F4EFE0",

    // Tinta/negro para contornos y texto
    ink: "#111111",
    textDark: "#111111",
    textMuted: "#4B5563",

    // Paleta vibrante estilo Super Mario
    primary: "#FFB703", // amarillo bloque ?
    accent: "#FF3B30", // rojo Mario vivo
    success: "#22C55E", // verde tubería / Yoshi
    danger: "#FF1F1F", // rojo alerta
    secondary: "#8B5CF6", // violeta
    sky: "#38BDF8", // azul cielo Mario

    // Contornos negros gruesos por defecto
    border: "#000000",

    shadow: "rgba(0,0,0,0.9)", // sombra dura por defecto
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
  elevation: {
    soft: 2,
    medium: 4,
    strong: 6,
  },
  fonts: {
    regular: "Sora_400Regular",
    medium: "Sora_600SemiBold",
    bold: "Sora_700Bold",
    extrabold: "Sora_800ExtraBold",
    mario: "NewSuperMarioFontU",
  },
  fontSize: {
    xs: 11,
    sm: 13,
    base: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Contorno negro grueso (neobrutalismo)
export const outline = ({ color = theme.colors.border, width = 3 } = {}) => ({
  borderColor: color,
  borderWidth: width,
});

// Genera estilos para títulos neobrutalistas con sombras múltiples
export const neoTitleStyles = ({
  fontSize = theme.fontSize.xl,
  color = theme.colors.textDark,
  shadowColor = theme.colors.primary,
  offset = 2,
} = {}) => {
  const base = {
    fontSize,
    fontFamily: theme.fonts.bold,
    textAlign: "center",
    color,
  };
  const abs = {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 0,
  };

  return {
    wrap: { position: "relative", alignItems: "center" },
    main: {
      ...base,
      textShadowColor: shadowColor,
      textShadowOffset: { width: offset, height: offset },
      textShadowRadius: 0,
      zIndex: 1,
    },
    shadow1: {
      ...base,
      ...abs,
      color: shadowColor,
      transform: [{ translateX: offset }, { translateY: offset }],
    },
    shadow2: {
      ...base,
      ...abs,
      color: shadowColor,
      transform: [{ translateX: -offset }, { translateY: 0 }],
    },
    shadow3: {
      ...base,
      ...abs,
      color: shadowColor,
      transform: [{ translateX: 0 }, { translateY: -offset }],
    },
    shadow4: {
      ...base,
      ...abs,
      color: shadowColor,
      transform: [{ translateX: -offset }, { translateY: -offset }],
    },
  };
};

// Sombra dura sin blur (neobrutalismo)
export const hardShadow = ({
  color = theme.colors.border,
  x = 4,
  y = 4,
  opacity = 1,
  elevation = 8,
} = {}) => ({
  shadowColor: color,
  shadowOffset: { width: x, height: y },
  shadowOpacity: opacity,
  shadowRadius: 0,
  elevation,
});
