import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import * as Animatable from "react-native-animatable";

import { theme } from "../../utils/theme";

const MARIO_PALETTE = [
  theme.colors.accent, // rojo Mario
  theme.colors.primary, // amarillo moneda
  theme.colors.success, // verde tubería
  "#38BDF8", // azul cielo
  theme.colors.secondary, // violeta
];

export default function NeoTitle({
  text = "",
  fontSize = theme.fontSize.xl,
  style,
  animated = false,
  animationDelay = 0,
  marginBottom = 0,
}) {
  const letters = useMemo(() => {
    let colorIdx = 0;

    return text.split("").map((char, index) => {
      const isSpace = char.trim().length === 0;
      const charColor = isSpace
        ? "transparent"
        : MARIO_PALETTE[colorIdx++ % MARIO_PALETTE.length];

      return {
        id: `${char}-${index}`,
        char,
        color: charColor,
        isSpace,
      };
    });
  }, [text]);

  const Wrapper = animated ? Animatable.View : View;
  const animProps = animated
    ? {
        animation: "fadeInDown",
        duration: 500,
        delay: animationDelay,
        useNativeDriver: true,
      }
    : {};

  const scaledFontSize = Math.round(fontSize * 1.15);
  const lineHeight = Math.round(scaledFontSize * 1.18);

  return (
    <Wrapper {...animProps} style={[styles.wrap, { marginBottom }, style]}>
      <View style={styles.row}>
        {letters.map((item) =>
          item.isSpace ? (
            <View
              key={item.id}
              style={{ width: Math.max(8, Math.round(scaledFontSize * 0.32)) }}
            />
          ) : (
            <View key={item.id} style={styles.letterBox}>
              {/* Sombra dura desplazada estilo Super Mario */}
              <Text
                allowFontScaling={false}
                style={[
                  styles.letter,
                  styles.shadowFar,
                  { fontSize: scaledFontSize, lineHeight },
                ]}
              >
                {item.char}
              </Text>
              {/* Contorno negro en 4 direcciones */}
              <Text
                allowFontScaling={false}
                style={[
                  styles.letter,
                  styles.outlineTL,
                  { fontSize: scaledFontSize, lineHeight },
                ]}
              >
                {item.char}
              </Text>
              <Text
                allowFontScaling={false}
                style={[
                  styles.letter,
                  styles.outlineTR,
                  { fontSize: scaledFontSize, lineHeight },
                ]}
              >
                {item.char}
              </Text>
              <Text
                allowFontScaling={false}
                style={[
                  styles.letter,
                  styles.outlineBL,
                  { fontSize: scaledFontSize, lineHeight },
                ]}
              >
                {item.char}
              </Text>
              <Text
                allowFontScaling={false}
                style={[
                  styles.letter,
                  styles.outlineBR,
                  { fontSize: scaledFontSize, lineHeight },
                ]}
              >
                {item.char}
              </Text>
              {/* Letra principal a color */}
              <Text
                allowFontScaling={false}
                style={[
                  styles.letter,
                  {
                    fontSize: scaledFontSize,
                    lineHeight,
                    color: item.color,
                  },
                ]}
              >
                {item.char}
              </Text>
            </View>
          ),
        )}
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
  },
  letterBox: {
    position: "relative",
    marginRight: 2,
  },
  letter: {
    fontFamily: theme.fonts.mario,
    includeFontPadding: false,
    zIndex: 2,
  },
  shadowFar: {
    position: "absolute",
    left: 3.5,
    top: 3.5,
    color: "#000000",
    zIndex: 0,
  },
  outlineTL: {
    position: "absolute",
    left: -1.5,
    top: -1.5,
    color: "#000000",
    zIndex: 1,
  },
  outlineTR: {
    position: "absolute",
    left: 1.5,
    top: -1.5,
    color: "#000000",
    zIndex: 1,
  },
  outlineBL: {
    position: "absolute",
    left: -1.5,
    top: 1.5,
    color: "#000000",
    zIndex: 1,
  },
  outlineBR: {
    position: "absolute",
    left: 2,
    top: 2,
    color: "#000000",
    zIndex: 1,
  },
});
