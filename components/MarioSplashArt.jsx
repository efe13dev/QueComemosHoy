import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Circle, G, Polygon, Rect } from "react-native-svg";

import { theme } from "../utils/theme";

const INK = theme.colors.border;

// Chef pixelado original con 3 poses de sprite arcade:
// - "jump": puño en alto para golpear el bloque y piernas de salto
// - "run1": ambos brazos abajo en balanceo y zancada abierta
// - "run2": brazos invertidos y paso cerrado
export const PixelChefShapes = ({ pose = "jump" }) => {
  const isJump = pose === "jump";
  const isRun1 = pose === "run1";

  return (
    <G>
      {/* Brazo derecho (adelantado) */}
      {isJump ? (
        <>
          <Rect
            x={88}
            y={34}
            width={16}
            height={42}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={5}
          />
          <Circle
            cx={96}
            cy={26}
            r={11}
            fill="#FFCF9E"
            stroke={INK}
            strokeWidth={5}
          />
        </>
      ) : isRun1 ? (
        <>
          <Rect
            x={86}
            y={74}
            width={16}
            height={26}
            rx={4}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={5}
          />
          <Circle
            cx={95}
            cy={102}
            r={8}
            fill="#FFCF9E"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      ) : (
        <>
          <Rect
            x={82}
            y={80}
            width={15}
            height={22}
            rx={4}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={5}
          />
          <Circle
            cx={90}
            cy={104}
            r={8}
            fill="#FFCF9E"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      )}

      {/* Brazo izquierdo (trasero) */}
      {isRun1 ? (
        <>
          <Rect
            x={14}
            y={80}
            width={16}
            height={24}
            rx={4}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={5}
          />
          <Circle
            cx={21}
            cy={106}
            r={8}
            fill="#FFCF9E"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      ) : (
        <>
          <Rect
            x={18}
            y={74}
            width={16}
            height={26}
            rx={4}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={5}
          />
          <Circle
            cx={25}
            cy={102}
            r={8}
            fill="#FFCF9E"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      )}

      {/* Piernas según la pose (salto vs zancada 1 vs zancada 2) */}
      {isJump ? (
        <>
          <Rect
            x={40}
            y={112}
            width={15}
            height={26}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={64}
            y={114}
            width={26}
            height={13}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={36}
            y={132}
            width={20}
            height={11}
            fill="#7C2D12"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={84}
            y={116}
            width={13}
            height={12}
            fill="#7C2D12"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      ) : isRun1 ? (
        <>
          {/* Pierna trasera extendida atrás */}
          <Rect
            x={28}
            y={112}
            width={16}
            height={22}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={22}
            y={130}
            width={20}
            height={11}
            fill="#7C2D12"
            stroke={INK}
            strokeWidth={4}
          />
          {/* Pierna delantera extendida adelante */}
          <Rect
            x={68}
            y={112}
            width={16}
            height={22}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={72}
            y={130}
            width={22}
            height={11}
            fill="#7C2D12"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      ) : (
        <>
          {/* Paso cerrado en el centro */}
          <Rect
            x={44}
            y={112}
            width={15}
            height={24}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={58}
            y={110}
            width={15}
            height={20}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={44}
            y={132}
            width={20}
            height={11}
            fill="#7C2D12"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={60}
            y={126}
            width={20}
            height={11}
            fill="#7C2D12"
            stroke={INK}
            strokeWidth={4}
          />
        </>
      )}

      {/* Cuerpo: chaquetilla blanca */}
      <Rect
        x={32}
        y={70}
        width={56}
        height={46}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={5}
      />
      <Rect x={58} y={72} width={4} height={42} fill={INK} />
      <Circle cx={52} cy={82} r={3} fill={INK} />
      <Circle cx={68} cy={82} r={3} fill={INK} />
      <Circle cx={52} cy={96} r={3} fill={INK} />
      <Circle cx={68} cy={96} r={3} fill={INK} />
      {/* Pañuelo rojo */}
      <Rect
        x={42}
        y={64}
        width={36}
        height={12}
        fill={theme.colors.accent}
        stroke={INK}
        strokeWidth={4}
      />
      {/* Cara */}
      <Rect
        x={36}
        y={36}
        width={48}
        height={32}
        fill="#FFCF9E"
        stroke={INK}
        strokeWidth={5}
      />
      <Rect x={47} y={44} width={7} height={10} fill={INK} />
      <Rect x={66} y={44} width={7} height={10} fill={INK} />
      <Rect x={42} y={58} width={36} height={9} rx={4} fill={INK} />
      {/* Gorro de chef */}
      <Rect
        x={26}
        y={24}
        width={68}
        height={14}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={5}
      />
      <Rect
        x={30}
        y={2}
        width={60}
        height={26}
        rx={12}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={5}
      />
    </G>
  );
};

export const PixelChef = ({ width = 60, height = 72, pose = "jump" }) => (
  <Svg width={width} height={height} viewBox="8 0 104 150">
    <PixelChefShapes pose={pose} />
  </Svg>
);

// Seta power-up estilo arcade/neobrutalista que sale del primer bloque
export const PowerMushroom = ({ width = 30, height = 30 }) => (
  <Svg width={width} height={height} viewBox="0 0 64 64">
    {/* Tallo crema con ojitos */}
    <Rect
      x={18}
      y={34}
      width={28}
      height={24}
      rx={6}
      fill="#FFCF9E"
      stroke={INK}
      strokeWidth={5}
    />
    <Rect x={26} y={40} width={4} height={9} rx={2} fill={INK} />
    <Rect x={34} y={40} width={4} height={9} rx={2} fill={INK} />
    {/* Sombrero rojo con motas blancas */}
    <Rect
      x={6}
      y={8}
      width={52}
      height={30}
      rx={15}
      fill={theme.colors.accent}
      stroke={INK}
      strokeWidth={5}
    />
    <Circle cx={19} cy={23} r={6} fill="#FFFFFF" />
    <Circle cx={32} cy={17} r={7} fill="#FFFFFF" />
    <Circle cx={45} cy={23} r={6} fill="#FFFFFF" />
  </Svg>
);

// Escena héroe animada: tarjeta enmarcada neobrutalista con tubería verde central,
// olla hirviendo (tapa y vapor animados), ingredientes power-up flotando y estrella latiendo.
export const HeroScene = ({ width = 400, height = 360 }) => {
  const tomatoFloat = useRef(new Animated.Value(0)).current;
  const drumstickFloat = useRef(new Animated.Value(0)).current;
  const lidRattle = useRef(new Animated.Value(0)).current;
  const steamRise = useRef(new Animated.Value(0)).current;
  const starPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const tomatoLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tomatoFloat, {
          toValue: -7,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(tomatoFloat, {
          toValue: 5,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const drumstickLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(drumstickFloat, {
          toValue: 6,
          duration: 820,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drumstickFloat, {
          toValue: -6,
          duration: 820,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const lidLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(lidRattle, {
          toValue: -5,
          duration: 130,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(lidRattle, {
          toValue: 0,
          duration: 130,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(lidRattle, {
          toValue: -3,
          duration: 110,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(lidRattle, {
          toValue: 0,
          duration: 110,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(320),
      ]),
    );

    const steamLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(steamRise, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(steamRise, {
          toValue: 0,
          duration: 400,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    const starLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(starPulse, {
          toValue: 1.07,
          duration: 500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(starPulse, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    tomatoLoop.start();
    drumstickLoop.start();
    lidLoop.start();
    steamLoop.start();
    starLoop.start();

    return () => {
      tomatoLoop.stop();
      drumstickLoop.stop();
      lidLoop.stop();
      steamLoop.stop();
      starLoop.stop();
    };
  }, [drumstickFloat, lidRattle, starPulse, steamRise, tomatoFloat]);

  const steamTranslateY = steamRise.interpolate({
    inputRange: [0, 1],
    outputRange: [3, -8],
  });
  const steamScale = steamRise.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0.92, 1.06, 0.96],
  });

  const layerStyle = { width, height };

  return (
    <View style={[styles.sceneRoot, layerStyle]}>
      {/* Capa base estática: marco, nubes, ladrillo, cuerpo de olla y tubería */}
      <Svg width={width} height={height} viewBox="0 0 400 360">
        {/* Sombra dura del marco */}
        <Rect x={30} y={24} width={352} height={316} rx={26} fill={INK} />
        {/* Marco cielo Mario */}
        <Rect
          x={18}
          y={12}
          width={352}
          height={316}
          rx={26}
          fill={theme.colors.sky}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Brillo superior del marco */}
        <Rect
          x={40}
          y={22}
          width={308}
          height={8}
          rx={4}
          fill="rgba(255,255,255,0.45)"
        />

        {/* Nubes simétricas de fondo */}
        <Rect
          x={42}
          y={132}
          width={78}
          height={28}
          rx={14}
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth={5}
        />
        <Rect
          x={268}
          y={114}
          width={78}
          height={28}
          rx={14}
          fill="#FFFFFF"
          stroke={INK}
          strokeWidth={5}
        />

        {/* Bloque izquierdo (ladrillo terracota) */}
        <G>
          <Rect
            x={132}
            y={40}
            width={58}
            height={58}
            rx={6}
            fill="#D97706"
            stroke={INK}
            strokeWidth={5}
          />
          <Rect
            x={132}
            y={40}
            width={58}
            height={7}
            fill="rgba(255,255,255,0.4)"
          />
          <Rect x={132} y={66} width={58} height={5} fill={INK} />
          <Rect x={159} y={40} width={5} height={28} fill={INK} />
          <Rect x={145} y={68} width={5} height={30} fill={INK} />
          <Rect x={173} y={68} width={5} height={30} fill={INK} />
        </G>

        {/* Bloque derecho (bloque amarillo) */}
        <G>
          <Rect
            x={198}
            y={40}
            width={58}
            height={58}
            rx={6}
            fill={theme.colors.primary}
            stroke={INK}
            strokeWidth={5}
          />
          <Rect
            x={198}
            y={40}
            width={58}
            height={7}
            fill="rgba(255,255,255,0.5)"
          />
          <Rect x={204} y={46} width={6} height={6} fill={INK} />
          <Rect x={244} y={46} width={6} height={6} fill={INK} />
          <Rect x={204} y={86} width={6} height={6} fill={INK} />
          <Rect x={244} y={86} width={6} height={6} fill={INK} />
        </G>

        {/* Cuerpo de la olla (sin la tapa ni el vapor, que van animados) */}
        <G>
          <Rect
            x={134}
            y={180}
            width={16}
            height={11}
            rx={4}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={238}
            y={180}
            width={16}
            height={11}
            rx={4}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={4}
          />
          <Rect
            x={148}
            y={168}
            width={92}
            height={48}
            rx={8}
            fill="#1F2937"
            stroke={INK}
            strokeWidth={5}
          />
        </G>

        {/* Tubería verde central apoyada sobre la base del marco */}
        <G>
          <Rect
            x={140}
            y={254}
            width={108}
            height={74}
            fill="#16A34A"
            stroke={INK}
            strokeWidth={6}
          />
          <Rect
            x={126}
            y={212}
            width={136}
            height={46}
            rx={4}
            fill={theme.colors.success}
            stroke={INK}
            strokeWidth={6}
          />
          <Rect x={154} y={262} width={16} height={60} fill="#4ADE80" />
          <Rect x={140} y={220} width={16} height={30} fill="#4ADE80" />
          <Rect
            x={130}
            y={216}
            width={128}
            height={7}
            fill="rgba(255,255,255,0.45)"
          />
        </G>
      </Svg>

      {/* Capa animada 1: Estrella del bloque amarillo latiendo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlayLayer,
          layerStyle,
          { transform: [{ scale: starPulse }] },
        ]}
      >
        <Svg width={width} height={height} viewBox="0 0 400 360">
          <Polygon
            points="227,51 231,62 243,62 234,69 237,81 227,74 217,81 220,69 211,62 223,62"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={3}
          />
        </Svg>
      </Animated.View>

      {/* Capa animada 2: Vapor subiendo de la olla */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlayLayer,
          layerStyle,
          {
            transform: [{ translateY: steamTranslateY }, { scale: steamScale }],
          },
        ]}
      >
        <Svg width={width} height={height} viewBox="0 0 400 360">
          <Circle
            cx={168}
            cy={142}
            r={7}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={3}
          />
          <Circle
            cx={194}
            cy={126}
            r={10}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={3}
          />
          <Circle
            cx={220}
            cy={142}
            r={7}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={3}
          />
        </Svg>
      </Animated.View>

      {/* Capa animada 3: Tapa roja de la olla hirviendo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlayLayer,
          layerStyle,
          { transform: [{ translateY: lidRattle }] },
        ]}
      >
        <Svg width={width} height={height} viewBox="0 0 400 360">
          <Rect
            x={140}
            y={158}
            width={108}
            height={14}
            rx={6}
            fill={theme.colors.accent}
            stroke={INK}
            strokeWidth={5}
          />
          <Rect
            x={184}
            y={149}
            width={20}
            height={10}
            rx={4}
            fill={theme.colors.primary}
            stroke={INK}
            strokeWidth={4}
          />
        </Svg>
      </Animated.View>

      {/* Capa animada 4: Tomate flotando a la izquierda */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlayLayer,
          layerStyle,
          { transform: [{ translateY: tomatoFloat }] },
        ]}
      >
        <Svg width={width} height={height} viewBox="0 0 400 360">
          <Circle
            cx={84}
            cy={218}
            r={22}
            fill={theme.colors.accent}
            stroke={INK}
            strokeWidth={5}
          />
          <Polygon
            points="84,196 89,204 99,202 92,209 95,219 84,212 73,219 76,209 69,202 79,204"
            fill={theme.colors.success}
            stroke={INK}
            strokeWidth={3}
          />
          <Circle cx={76} cy={214} r={4} fill="rgba(255,255,255,0.65)" />
        </Svg>
      </Animated.View>

      {/* Capa animada 5: Muslo de pollo flotando a la derecha */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlayLayer,
          layerStyle,
          { transform: [{ translateY: drumstickFloat }] },
        ]}
      >
        <Svg width={width} height={height} viewBox="0 0 400 360">
          <G transform="rotate(14 304 218)">
            <Circle
              cx={296}
              cy={218}
              r={18}
              fill="#FBBF24"
              stroke={INK}
              strokeWidth={5}
            />
            <Rect
              x={310}
              y={213}
              width={22}
              height={10}
              rx={5}
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth={4}
            />
            <Circle
              cx={332}
              cy={212}
              r={6}
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth={4}
            />
            <Circle
              cx={332}
              cy={224}
              r={6}
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth={4}
            />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  sceneRoot: {
    position: "relative",
  },
  overlayLayer: {
    position: "absolute",
    top: 0,
    left: 0,
  },
});

export default HeroScene;
