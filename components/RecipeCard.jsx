import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";

import { outline, theme } from "../utils/theme";

import RetroButton from "./ui/RetroButton";

const CATEGORY_THEMES = {
  Pollo: { bg: theme.colors.primary, text: theme.colors.ink },
  "Pasta & Arroces": { bg: "#FB923C", text: theme.colors.ink },
  Pescados: { bg: "#38BDF8", text: theme.colors.ink },
  Verduras: { bg: theme.colors.success, text: theme.colors.ink },
  "Otras carnes": { bg: theme.colors.accent, text: "#FFFFFF" },
  Guisos: { bg: theme.colors.secondary, text: "#FFFFFF" },
};

function RecipeCardInner({
  recipe,
  isNarrow = false,
  buttonShadowOffset,
  buttonShadowColor,
  buttonShadowPadding,
}) {
  const navigation = useNavigation();

  const changeScreen = useCallback(() => {
    navigation.navigate("DetailRecipe", { id: recipe.id });
  }, [navigation, recipe.id]);

  const catTheme = CATEGORY_THEMES[recipe?.category] || {
    bg: theme.colors.secondary,
    text: "#FFFFFF",
  };

  return (
    <View style={[styles.cardWrap, isNarrow && styles.cardWrapNarrow]}>
      <View style={styles.cardShadow} />
      <View style={styles.container}>
        <View style={[styles.imageWrap, isNarrow && styles.imageWrapNarrow]}>
          {recipe.image ? (
            <Image
              source={{ uri: recipe.image }}
              style={styles.image}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={styles.noImagePlaceholder} />
          )}
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.38)"]}
            style={styles.imageOverlay}
          />
        </View>

        <View style={[styles.dividerLine, { backgroundColor: catTheme.bg }]} />

        {recipe?.category ? (
          <View style={[styles.badgeWrap, isNarrow && styles.badgeNarrow]}>
            <View style={styles.badgeShadow} />
            <View style={[styles.badge, { backgroundColor: catTheme.bg }]}>
              <Text
                style={[
                  styles.badgeText,
                  { color: catTheme.text },
                  catTheme.text === "#FFFFFF" && styles.badgeTextLightShadow,
                ]}
                numberOfLines={1}
              >
                {recipe.category}
              </Text>
            </View>
          </View>
        ) : null}

        <View
          style={[
            styles.contentWrapper,
            isNarrow && styles.contentWrapperNarrow,
          ]}
        >
          <View style={styles.titleContainer}>
            <Text
              style={[styles.text_name, isNarrow && styles.textNameNarrow]}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {recipe.name}
            </Text>
          </View>
        </View>

        <View
          style={[styles.timerSection, isNarrow && styles.timerSectionNarrow]}
        >
          <View style={styles.timerWrap}>
            <View style={styles.timerShadow} />
            <View
              style={[styles.timerBadge, isNarrow && styles.timerBadgeNarrow]}
            >
              <MaterialCommunityIcons
                name="clock-outline"
                size={isNarrow ? 15 : 16}
                color={theme.colors.ink}
              />
              <Text
                style={[styles.text_time, isNarrow && styles.textTimeNarrow]}
              >
                {recipe.time} min
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.buttonContainer,
            isNarrow && styles.buttonContainerNarrow,
          ]}
        >
          <RetroButton
            onPress={changeScreen}
            style={[styles.buttonFull, isNarrow && styles.buttonFullNarrow]}
            shadowOffset={buttonShadowOffset}
            shadowColor={buttonShadowColor}
            shadowPadding={buttonShadowPadding}
          >
            <View
              style={[styles.buttonInner, isNarrow && styles.buttonInnerNarrow]}
            >
              <Text
                style={[
                  styles.buttonLabel,
                  isNarrow && styles.buttonLabelNarrow,
                ]}
                numberOfLines={1}
              >
                Ver receta
              </Text>
              <MaterialCommunityIcons
                name="arrow-right-bold"
                size={isNarrow ? 17 : 18}
                color={theme.colors.ink}
              />
            </View>
          </RetroButton>
        </View>

        {/* Remaches inferiores estilo bloque Mario */}
        <View style={[styles.rivet, styles.rivetBL]} />
        <View style={[styles.rivet, styles.rivetBR]} />
      </View>
    </View>
  );
}

export const RecipeCard = memo(RecipeCardInner);

const styles = StyleSheet.create({
  cardWrap: {
    width: "100%",
    height: 326,
    marginVertical: 6,
    paddingRight: 5,
    paddingBottom: 5,
    position: "relative",
  },
  cardWrapNarrow: {
    height: 342,
    marginVertical: 6,
  },
  cardShadow: {
    position: "absolute",
    left: 5,
    top: 5,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  container: {
    backgroundColor: theme.colors.surface,
    width: "100%",
    height: "100%",
    borderRadius: 0,
    flexDirection: "column",
    alignItems: "center",
    ...outline({ width: 3 }),
    overflow: "hidden",
    position: "relative",
  },
  imageWrap: {
    width: "100%",
    height: "47%",
    position: "relative",
  },
  imageWrapNarrow: {
    height: "46%",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "45%",
  },
  dividerLine: {
    width: "100%",
    height: 6,
    backgroundColor: theme.colors.primary,
    borderTopWidth: 2.5,
    borderBottomWidth: 2.5,
    borderColor: theme.colors.border,
  },
  badgeWrap: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingRight: 2.5,
    paddingBottom: 2.5,
    zIndex: 2,
  },
  badgeShadow: {
    position: "absolute",
    left: 2.5,
    top: 2.5,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  badge: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 0,
    ...outline({ width: 2.5 }),
  },
  badgeNarrow: {
    maxWidth: "70%",
  },
  badgeText: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.extrabold,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  badgeTextLightShadow: {
    textShadowColor: "#000000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  contentWrapper: {
    width: "100%",
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 36,
  },
  contentWrapperNarrow: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 44,
  },
  titleContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  timerSection: {
    width: "100%",
    alignItems: "center",
    position: "absolute",
    bottom: 62,
  },
  timerWrap: {
    position: "relative",
    paddingRight: 2.5,
    paddingBottom: 2.5,
  },
  timerShadow: {
    position: "absolute",
    left: 2.5,
    top: 2.5,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFF3C4",
    paddingVertical: 3,
    paddingHorizontal: 10,
    ...outline({ width: 2 }),
  },
  text_name: {
    color: theme.colors.textDark,
    fontSize: 16.5,
    fontFamily: theme.fonts.extrabold,
    textAlign: "center",
    paddingHorizontal: 4,
    lineHeight: 20,
  },
  textNameNarrow: {
    fontSize: 19,
    paddingHorizontal: 10,
  },
  text_time: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.bold,
    fontSize: 12.5,
  },
  textTimeNarrow: {
    fontSize: 12,
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    position: "absolute",
    bottom: 4,
    height: 54,
  },
  buttonContainerNarrow: {
    height: 62,
    paddingHorizontal: 12,
    paddingBottom: 6,
  },
  buttonFull: {
    width: "90%",
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  buttonFullNarrow: {
    width: "100%",
    minHeight: 46,
    paddingVertical: 9,
  },
  buttonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  buttonInnerNarrow: {
    gap: 8,
  },
  buttonLabel: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.extrabold,
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  buttonLabelNarrow: {
    fontSize: 15,
  },
  timerSectionNarrow: {
    bottom: 74,
  },
  timerBadgeNarrow: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  noImagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: theme.colors.surfaceElevated,
  },
  rivet: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 1,
    backgroundColor: theme.colors.border,
    opacity: 0.7,
  },
  rivetBL: {
    bottom: 4,
    left: 4,
  },
  rivetBR: {
    bottom: 4,
    right: 4,
  },
});
