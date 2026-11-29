import Constants from "expo-constants";
import { ScrollView, StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

import AddFormRecipe from "../components/AddFormRecipe";
import NeoTitle from "../components/ui/NeoTitle";
import { useResponsive } from "../hooks/useResponsive";
import { theme } from "../utils/theme";

const MarioAddRecipeBadge = ({ size = 64 }) => (
  <Svg width={size} height={size} viewBox="0 0 120 120">
    {/* Sombra dura del bloque */}
    <Rect x="16" y="16" width="94" height="94" rx="14" fill="#000000" />

    {/* Bloque verde tubería estilo Super Mario */}
    <Rect
      x="10"
      y="10"
      width="94"
      height="94"
      rx="14"
      fill={theme.colors.success}
      stroke="#000000"
      strokeWidth="5"
    />

    {/* Brillo superior del bloque */}
    <Path
      d="M22 17 L92 17"
      stroke="rgba(255,255,255,0.55)"
      strokeWidth="4"
      strokeLinecap="round"
    />

    {/* 4 Remaches en las esquinas */}
    <Circle cx="21" cy="21" r="3" fill="#000000" />
    <Circle cx="93" cy="21" r="3" fill="#000000" />
    <Circle cx="21" cy="93" r="3" fill="#000000" />
    <Circle cx="93" cy="93" r="3" fill="#000000" />

    {/* Sombra de la libreta de recetas */}
    <G transform="translate(3 3)" opacity="0.24">
      <Rect x="32" y="28" width="46" height="58" rx="6" fill="#000000" />
      <Circle cx="76" cy="74" r="16" fill="#000000" />
    </G>

    {/* Hoja de recetario */}
    <Rect
      x="32"
      y="28"
      width="46"
      height="58"
      rx="6"
      fill="#FFFBEB"
      stroke="#000000"
      strokeWidth="4.5"
    />
    {/* Lomo rojo de la libreta */}
    <Rect
      x="32"
      y="28"
      width="11"
      height="58"
      rx="3"
      fill={theme.colors.accent}
      stroke="#000000"
      strokeWidth="4"
    />
    {/* Líneas de texto de la receta */}
    <Path
      d="M50 42 L69 42 M50 53 L69 53 M50 64 L62 64"
      stroke="#000000"
      strokeWidth="4"
      strokeLinecap="round"
    />

    {/* Moneda / Medalla dorada con símbolo + */}
    <Circle
      cx="76"
      cy="74"
      r="16"
      fill={theme.colors.primary}
      stroke="#000000"
      strokeWidth="4.5"
    />
    <Path
      d="M76 67 L76 81 M69 74 L83 74"
      stroke="#000000"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </Svg>
);

const AddRecipeScreen = () => {
  const { isNarrow } = useResponsive();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          isNarrow && styles.scrollContainerNarrow,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerWrap}>
          <MarioAddRecipeBadge size={isNarrow ? 58 : 64} />
          <NeoTitle
            text="Nueva receta"
            fontSize={theme.fontSize.xl}
            shadowColor={theme.colors.primary}
            marginBottom={theme.spacing.xs}
          />
        </View>

        <View style={styles.formContainer}>
          <AddFormRecipe />
        </View>
      </ScrollView>
    </View>
  );
};

export default AddRecipeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerWrap: {
    alignItems: "center",
    paddingTop: Constants.statusBarHeight + 4,
    marginBottom: theme.spacing.sm,
    gap: 4,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  scrollContainerNarrow: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  formContainer: {
    width: "100%",
  },
});
