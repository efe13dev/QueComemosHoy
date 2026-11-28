import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";

import {
  HeroScene,
  PixelChef,
  PowerMushroom,
} from "../components/MarioSplashArt";
import { hardShadow, outline, theme } from "../utils/theme";

// Coreografía:
// 1) El chef salta en pose "jump" bajo el primer bloque ("QUE") y lo golpea en HIT_IMPACT_TIME (520ms)
// 2) La seta emerge (520ms -> 780ms) y empieza a deslizarse enseguida (780ms)
// 3) El chef aterriza (700ms), cambia a pose de carrera ("run1"/"run2" con brazo abajo y piernas en movimiento)
//    y arranca a correr un poco después (1040ms), manteniendo siempre a la seta por delante de él
const CHEF_JUMP_START = 320;
const CHEF_JUMP_UP = 200;
const CHEF_JUMP_DOWN = 180;
const HIT_IMPACT_TIME = CHEF_JUMP_START + CHEF_JUMP_UP; // 520ms
const MUSHROOM_EMERGE_DURATION = 260;
const MUSHROOM_SLIDE_START = HIT_IMPACT_TIME + MUSHROOM_EMERGE_DURATION; // 780ms
const MUSHROOM_SLIDE_DURATION = 2050;
const CHEF_WAIT_AFTER_LAND = 340; // Pausa para que la seta tome ventaja delante del chef
const CHEF_CHASE_START =
  CHEF_JUMP_START + CHEF_JUMP_UP + CHEF_JUMP_DOWN + CHEF_WAIT_AFTER_LAND; // 1040ms
const CHEF_CHASE_DURATION = 2050;

const MARIO_FONT = "NewSuperMarioFontU";
const MARIO_COLORS = [
  theme.colors.accent, // rojo
  theme.colors.secondary, // violeta
  theme.colors.success, // verde
  theme.colors.sky, // azul cielo
];

// 3 bloques largos tipo plataforma arcade (uno por palabra) para que las letras sean grandes y legibles
const WORD_BLOCKS = (() => {
  const words = ["QUE", "COMEMOS", "HOY"];
  let colorIdx = 0;

  return words.map((word, wordIndex) => ({
    id: `word-${word}`,
    wordIndex,
    letters: word.split("").map((char, charIdx) => {
      const color = MARIO_COLORS[colorIdx % MARIO_COLORS.length];

      colorIdx += 1;

      return {
        id: `${word}-${charIdx}`,
        char,
        color,
      };
    }),
  }));
})();

Animatable.initializeRegistryWithDefinitions({
  brutalBounce: {
    0: { opacity: 0, scale: 0.3, rotate: "-15deg" },
    0.5: { opacity: 0.8, scale: 1.15, rotate: "4deg" },
    0.75: { opacity: 1, scale: 0.96, rotate: "-2deg" },
    1: { opacity: 1, scale: 1, rotate: "0deg" },
  },
  slideUpSnap: {
    0: { opacity: 0, translateY: 36 },
    0.7: { opacity: 1, translateY: -6 },
    1: { opacity: 1, translateY: 0 },
  },
  badgePunch: {
    0: { opacity: 0, scale: 0.2, rotate: "25deg" },
    0.5: { opacity: 1, scale: 1.22, rotate: "-8deg" },
    0.75: { opacity: 1, scale: 0.94, rotate: "4deg" },
    1: { opacity: 1, scale: 1, rotate: "0deg" },
  },
  neoPulse: {
    0: { scale: 1, translateX: 0, translateY: 0 },
    0.5: { scale: 1.05, translateX: -1, translateY: 1 },
    1: { scale: 1, translateX: 0, translateY: 0 },
  },
  taglineGlitch: {
    0: { translateX: 0, opacity: 1 },
    0.2: { translateX: -1.5, opacity: 0.95 },
    0.4: { translateX: 1.5, opacity: 1 },
    0.6: { translateX: -1, opacity: 0.97 },
    1: { translateX: 0, opacity: 1 },
  },
  firstBlockHit: {
    0: { translateY: 0, scale: 1 },
    0.35: { translateY: -16, scale: 1.06 },
    0.7: { translateY: 2, scale: 0.98 },
    1: { translateY: 0, scale: 1 },
  },
  mushroomStepDip: {
    0: { translateY: 0 },
    0.45: { translateY: 5 },
    1: { translateY: 0 },
  },
});

const WordBlock = ({
  letters,
  wordIndex,
  blockHeight,
  fontSize,
  horizontalPad,
}) => {
  const isFirst = wordIndex === 0;
  // Los bloques 2 ("COMEMOS") y 3 ("HOY") se hunden levemente cuando la seta pasa sobre ellos
  const stepDelay =
    MUSHROOM_SLIDE_START + (wordIndex === 1 ? 360 : wordIndex === 2 ? 1050 : 0);

  return (
    <Animatable.View
      animation={isFirst ? "firstBlockHit" : "mushroomStepDip"}
      duration={isFirst ? 360 : 260}
      delay={isFirst ? HIT_IMPACT_TIME : stepDelay}
      useNativeDriver
      style={[
        styles.wordBlock,
        {
          height: blockHeight,
          paddingHorizontal: horizontalPad,
        },
      ]}
    >
      <View style={styles.blockShine} />
      <View style={[styles.rivet, styles.rivetTopLeft]} />
      <View style={[styles.rivet, styles.rivetTopRight]} />
      <View style={[styles.rivet, styles.rivetBottomLeft]} />
      <View style={[styles.rivet, styles.rivetBottomRight]} />
      <View style={styles.wordLettersRow}>
        {letters.map((item) => (
          <Text
            key={item.id}
            allowFontScaling={false}
            style={[
              styles.blockLetter,
              {
                fontSize,
                lineHeight: fontSize + 4,
                color: item.color,
                fontFamily: MARIO_FONT,
              },
            ]}
          >
            {item.char}
          </Text>
        ))}
      </View>
    </Animatable.View>
  );
};

const SplashScreen = () => {
  const { width, height } = useWindowDimensions();
  const [chefPose, setChefPose] = useState("jump");

  const verticalPad = Math.max(height * 0.08, 48);
  const imageWidth = Math.min(width * 0.78, 330);
  const imageHeight = Math.round(imageWidth * 0.9);

  // Dimensiones generosas para los 3 bloques de palabra en una sola fila
  const isCompact = width < 380;
  const blockHeight = isCompact ? 50 : 56;
  const fontSize = isCompact ? 22 : 25;
  const horizontalPad = isCompact ? 10 : 13;
  const stageWidth = Math.min(width - 20, 420);
  const exitDistance = stageWidth + 60;

  const mushroomSize = isCompact ? 34 : 38;
  const chefWidth = isCompact ? 46 : 52;
  const chefHeight = Math.round(chefWidth * 1.2);
  // Posición inicial centrada bajo el primer bloque ("QUE")
  const startOffsetLeft = isCompact ? 18 : 24;

  // Valores animados para la seta y el chef
  const mushroomX = useRef(new Animated.Value(0)).current;
  const mushroomY = useRef(new Animated.Value(blockHeight * 0.55)).current;
  const mushroomOpacity = useRef(new Animated.Value(0)).current;
  const chefX = useRef(new Animated.Value(0)).current;
  const chefY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Seta: emerge del primer bloque ("QUE") y se desliza por encima con ventaja sobre el chef
    const mushroomSequence = Animated.sequence([
      Animated.delay(HIT_IMPACT_TIME),
      Animated.parallel([
        Animated.timing(mushroomOpacity, {
          toValue: 1,
          duration: 70,
          useNativeDriver: true,
        }),
        Animated.timing(mushroomY, {
          toValue: 0,
          duration: MUSHROOM_EMERGE_DURATION,
          easing: Easing.out(Easing.back(1.4)),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(mushroomX, {
        toValue: exitDistance,
        duration: MUSHROOM_SLIDE_DURATION,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]);

    // 2. Chef: salta con el puño arriba ("jump"), aterriza, espera a que la seta se adelante
    //    y corre por debajo persiguiéndola
    const hopCount = 9;
    const singleHopHalf = Math.floor(CHEF_CHASE_DURATION / (hopCount * 2));
    const chaseHops = [];

    for (let i = 0; i < hopCount; i += 1) {
      chaseHops.push(
        Animated.timing(chefY, {
          toValue: -7,
          duration: singleHopHalf,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(chefY, {
          toValue: 0,
          duration: singleHopHalf,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      );
    }

    const chefSequence = Animated.sequence([
      Animated.delay(CHEF_JUMP_START),
      Animated.timing(chefY, {
        toValue: -20,
        duration: CHEF_JUMP_UP,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(chefY, {
        toValue: 0,
        duration: CHEF_JUMP_DOWN,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.delay(CHEF_WAIT_AFTER_LAND),
      Animated.parallel([
        Animated.timing(chefX, {
          toValue: exitDistance,
          duration: CHEF_CHASE_DURATION,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.sequence(chaseHops),
      ]),
    ]);

    // 3. Animación de sprite del chef: al aterrizar baja el brazo y alterna las piernas ("run1" <-> "run2")
    let runInterval = null;
    const landTimer = setTimeout(
      () => {
        setChefPose("run2");
      },
      CHEF_JUMP_START + CHEF_JUMP_UP + CHEF_JUMP_DOWN,
    );

    const chaseSpriteTimer = setTimeout(() => {
      let toggle = true;

      setChefPose("run1");
      runInterval = setInterval(() => {
        toggle = !toggle;
        setChefPose(toggle ? "run1" : "run2");
      }, 115);
    }, CHEF_CHASE_START);

    mushroomSequence.start();
    chefSequence.start();

    return () => {
      mushroomSequence.stop();
      chefSequence.stop();
      clearTimeout(landTimer);
      clearTimeout(chaseSpriteTimer);
      if (runInterval) clearInterval(runInterval);
    };
  }, [chefX, chefY, exitDistance, mushroomOpacity, mushroomX, mushroomY]);

  return (
    <LinearGradient
      colors={[theme.colors.background, theme.colors.surfaceAlt]}
      style={[
        styles.container,
        { paddingTop: verticalPad, paddingBottom: verticalPad },
      ]}
    >
      {/* Bloque superior: ilustración principal enmarcada */}
      <Animatable.View
        animation="brutalBounce"
        useNativeDriver
        duration={950}
        style={[styles.heroWrap, { width: imageWidth, height: imageHeight }]}
      >
        <HeroScene width={imageWidth} height={imageHeight} />
      </Animatable.View>

      {/* Bloque central: plataforma de 3 bloques grandes con la seta delante y el chef detrás */}
      <Animatable.View
        style={styles.stageContainer}
        animation="slideUpSnap"
        delay={80}
        duration={380}
        useNativeDriver
      >
        <View
          style={[
            styles.blocksStage,
            {
              width: stageWidth,
              marginTop: mushroomSize + 8,
              marginBottom: chefHeight + 8,
            },
          ]}
        >
          {/* Seta que sale del bloque "QUE" y desliza por encima con ventaja */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.mushroomRunner,
              {
                top: -mushroomSize - 3,
                left: startOffsetLeft + 4,
                opacity: mushroomOpacity,
                transform: [
                  { translateX: mushroomX },
                  { translateY: mushroomY },
                ],
              },
            ]}
          >
            <PowerMushroom width={mushroomSize} height={mushroomSize} />
          </Animated.View>

          {/* Fila única con 3 bloques grandes y legibles: [QUE] [COMEMOS] [HOY] */}
          <View style={styles.letterRow}>
            {WORD_BLOCKS.map((block) => (
              <WordBlock
                key={block.id}
                letters={block.letters}
                wordIndex={block.wordIndex}
                blockHeight={blockHeight}
                fontSize={fontSize}
                horizontalPad={horizontalPad}
              />
            ))}
          </View>

          {/* Chef con animación de brazos/piernas que golpea el bloque y persigue a la seta */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.chefRunner,
              {
                top: blockHeight + 4,
                left: startOffsetLeft,
                transform: [{ translateX: chefX }, { translateY: chefY }],
              },
            ]}
          >
            <PixelChef width={chefWidth} height={chefHeight} pose={chefPose} />
          </Animated.View>
        </View>
      </Animatable.View>

      {/* Bloque inferior: badge de versión y subtítulo */}
      <View style={styles.footerGroup}>
        <Animatable.View
          animation="badgePunch"
          delay={1100}
          duration={550}
          useNativeDriver
          style={styles.versionBadge}
        >
          <View style={styles.textStack}>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[
                styles.versionText,
                styles.versionShadow,
                { fontFamily: MARIO_FONT },
              ]}
            >
              4.0.0
            </Text>
            <Animatable.Text
              allowFontScaling={false}
              numberOfLines={1}
              animation="neoPulse"
              iterationCount="infinite"
              duration={1100}
              direction="alternate"
              useNativeDriver
              style={[styles.versionText, { fontFamily: MARIO_FONT }]}
            >
              4.0.0
            </Animatable.Text>
          </View>
        </Animatable.View>

        <Animatable.View
          animation="slideUpSnap"
          delay={1350}
          duration={550}
          useNativeDriver
          style={styles.taglineContainer}
        >
          <View style={styles.textStack}>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[
                styles.taglineText,
                styles.taglineShadow,
                { fontFamily: MARIO_FONT },
              ]}
            >
              neobrutalist version
            </Text>
            <Animatable.Text
              allowFontScaling={false}
              numberOfLines={1}
              animation="taglineGlitch"
              iterationCount="infinite"
              duration={1200}
              direction="alternate"
              useNativeDriver
              style={[styles.taglineText, { fontFamily: MARIO_FONT }]}
            >
              neobrutalist version
            </Animatable.Text>
          </View>
        </Animatable.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  heroWrap: {
    alignSelf: "center",
  },
  stageContainer: {
    justifyContent: "center",
    alignItems: "center",
    overflow: "visible",
    alignSelf: "center",
  },
  footerGroup: {
    alignItems: "center",
    justifyContent: "center",
  },
  blocksStage: {
    position: "relative",
    overflow: "visible",
    alignSelf: "center",
  },
  letterRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    zIndex: 2,
  },
  mushroomRunner: {
    position: "absolute",
    zIndex: 1,
  },
  chefRunner: {
    position: "absolute",
    zIndex: 3,
  },
  wordBlock: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: 6,
    overflow: "hidden",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 5 }),
  },
  wordLettersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  blockShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  rivet: {
    position: "absolute",
    width: 4,
    height: 4,
    backgroundColor: theme.colors.border,
  },
  rivetTopLeft: {
    top: 4,
    left: 4,
  },
  rivetTopRight: {
    top: 4,
    right: 4,
  },
  rivetBottomLeft: {
    bottom: 4,
    left: 4,
  },
  rivetBottomRight: {
    bottom: 4,
    right: 4,
  },
  blockLetter: {
    includeFontPadding: false,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0,
  },
  textStack: {
    position: "relative",
    padding: 0,
  },
  versionBadge: {
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 6 }),
    position: "relative",
  },
  versionText: {
    fontSize: 18,
    color: theme.colors.ink,
    includeFontPadding: false,
    lineHeight: 22,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    zIndex: 1,
  },
  versionShadow: {
    color: "#000000",
    position: "absolute",
    left: 0,
    top: 0,
    transform: [{ translateX: 0.5 }, { translateY: 0.5 }],
    zIndex: 0,
    opacity: 0.9,
  },
  taglineContainer: {
    marginTop: 18,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: theme.colors.secondary,
    ...outline({ width: 2 }),
    ...hardShadow({ x: 2, y: 2, elevation: 4 }),
    position: "relative",
  },
  taglineText: {
    fontSize: 12,
    color: theme.colors.surface,
    includeFontPadding: false,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: "lowercase",
    zIndex: 1,
  },
  taglineShadow: {
    color: "#000000",
    position: "absolute",
    left: 0,
    top: 0,
    transform: [{ translateX: 1 }, { translateY: 1 }],
    zIndex: 0,
    opacity: 0.9,
  },
});

export default SplashScreen;
