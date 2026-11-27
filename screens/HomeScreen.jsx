import Constants from "expo-constants";
import { StatusBar, StyleSheet, View } from "react-native";
import * as Animatable from "react-native-animatable";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

import { GenerateMenu } from "../components/GenerateMenu";
import { theme } from "../utils/theme";

const MarioChefBadge = ({ size = 66 }) => (
  <Svg width={size} height={size} viewBox="0 0 120 120">
    {/* Sombra dura del bloque */}
    <Rect x="16" y="16" width="94" height="94" rx="14" fill="#000000" />

    {/* Bloque amarillo estilo Super Mario */}
    <Rect
      x="10"
      y="10"
      width="94"
      height="94"
      rx="14"
      fill={theme.colors.primary}
      stroke="#000000"
      strokeWidth="5"
    />

    {/* Brillo superior del bloque */}
    <Path
      d="M22 17 L92 17"
      stroke="rgba(255,255,255,0.65)"
      strokeWidth="4"
      strokeLinecap="round"
    />

    {/* 4 Remaches en las esquinas */}
    <Circle cx="21" cy="21" r="3" fill="#000000" />
    <Circle cx="93" cy="21" r="3" fill="#000000" />
    <Circle cx="21" cy="93" r="3" fill="#000000" />
    <Circle cx="93" cy="93" r="3" fill="#000000" />

    {/* Sombra del gorro */}
    <G transform="translate(3 3)" opacity="0.22">
      <Path
        d="M36 62 C24 60 22 44 33 38 C34 26 49 22 57 30 C65 22 80 26 81 38 C92 44 90 60 78 62 Z"
        fill="#000000"
      />
      <Rect x="36" y="60" width="42" height="22" rx="4" fill="#000000" />
    </G>

    {/* Copa esponjosa del gorro de chef */}
    <Path
      d="M36 62 C24 60 22 44 33 38 C34 26 49 22 57 30 C65 22 80 26 81 38 C92 44 90 60 78 62 Z"
      fill="#FFFFFF"
      stroke="#000000"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />

    {/* Pliegues del gorro */}
    <Path
      d="M46 46 L48 58 M57 43 L57 58 M68 46 L66 58"
      stroke="#000000"
      strokeWidth="3.5"
      strokeLinecap="round"
    />

    {/* Banda inferior del gorro con cinta roja estilo Mario */}
    <Rect
      x="36"
      y="60"
      width="42"
      height="20"
      rx="4"
      fill="#FFFBEB"
      stroke="#000000"
      strokeWidth="4.5"
    />
    <Rect
      x="36"
      y="69"
      width="42"
      height="11"
      rx="2"
      fill={theme.colors.accent}
      stroke="#000000"
      strokeWidth="4"
    />
  </Svg>
);

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <Animatable.View
        animation="fadeInDown"
        duration={500}
        useNativeDriver
        style={styles.iconContainer}
      >
        <MarioChefBadge size={66} />
      </Animatable.View>
      <GenerateMenu />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  iconContainer: {
    alignItems: "center",
    paddingTop: Constants.statusBarHeight + 4,
    paddingBottom: 2,
  },
});
