import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import Constants from "expo-constants";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";

import { RecipeCard } from "../components/RecipeCard";
import NeoTitle from "../components/ui/NeoTitle";
import RetroInput from "../components/ui/RetroInput";
import { getRecipes } from "../data/api";
import { useResponsive } from "../hooks/useResponsive";
import { outline, theme } from "../utils/theme";

const BUTTON_SHADOW_OFFSET = {
  default: { x: 3, y: 3 },
  pressed: { x: 1, y: 1 },
};

const CATEGORIES = [
  { label: "Todas", value: "ALL", color: theme.colors.primary },
  { label: "Pollo", value: "Pollo", color: theme.colors.primary },
  {
    label: "Pasta & Arroces",
    value: "Pasta & Arroces",
    color: "#FB923C",
  },
  { label: "Pescados", value: "Pescados", color: "#38BDF8" },
  { label: "Verduras", value: "Verduras", color: theme.colors.success },
  { label: "Otras carnes", value: "Otras carnes", color: theme.colors.accent },
  { label: "Guisos", value: "Guisos", color: theme.colors.secondary },
];

const MarioRecipeBookBadge = ({ size = 64 }) => (
  <Svg width={size} height={size} viewBox="0 0 120 120">
    {/* Sombra dura del bloque */}
    <Rect x="16" y="16" width="94" height="94" rx="14" fill="#000000" />

    {/* Bloque violeta estilo Super Mario */}
    <Rect
      x="10"
      y="10"
      width="94"
      height="94"
      rx="14"
      fill={theme.colors.secondary}
      stroke="#000000"
      strokeWidth="5"
    />

    {/* Brillo superior */}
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

    {/* Sombra del bol */}
    <G transform="translate(3 3)" opacity="0.24">
      <Path d="M28 58 L86 58 Q84 86 57 86 Q30 86 28 58 Z" fill="#000000" />
    </G>

    {/* Palillos / cuchara asomando */}
    <Path
      d="M62 56 L84 30 M70 58 L90 36"
      stroke="#FFB703"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    <Path
      d="M62 56 L84 30 M70 58 L90 36"
      stroke="#000000"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Fideos / comida asomando */}
    <Path
      d="M36 58 Q46 44 57 54 Q68 44 78 58"
      fill="#FFE8A3"
      stroke="#000000"
      strokeWidth="4"
      strokeLinejoin="round"
    />

    {/* Bol de comida */}
    <Path
      d="M28 58 L86 58 Q84 84 57 84 Q30 84 28 58 Z"
      fill="#FFFFFF"
      stroke="#000000"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />
    {/* Franja roja del bol */}
    <Path
      d="M31 66 L83 66"
      stroke={theme.colors.accent}
      strokeWidth="5"
      strokeLinecap="round"
    />
    {/* Base del bol */}
    <Rect
      x="45"
      y="82"
      width="24"
      height="6"
      rx="2"
      fill={theme.colors.primary}
      stroke="#000000"
      strokeWidth="3.5"
    />
  </Svg>
);

const MyRecipes = ({ navigation }) => {
  const { isNarrow } = useResponsive();
  const [recipes, setRecipes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const numColumns = isNarrow ? 1 : 2;

  const filteredRecipes = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return recipes.filter((recipe) => {
      const matchesCategory =
        selectedCategory === "ALL" || recipe.category === selectedCategory;
      const matchesSearch = !query || recipe.name.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [searchText, selectedCategory, recipes]);

  const getListRecipes = useCallback(async () => {
    const data = await getRecipes();
    const sortedData = data.sort((a, b) => a.name.localeCompare(b.name));

    setRecipes(sortedData);
  }, []);

  useEffect(() => {
    getListRecipes();

    const unsubscribe = navigation.addListener("focus", () => {
      getListRecipes();
    });

    return unsubscribe;
  }, [navigation, getListRecipes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await getListRecipes();
    setRefreshing(false);
  }, [getListRecipes]);

  const renderItem = useCallback(
    ({ item }) => (
      <View
        style={[
          styles.recipeCardContainer,
          isNarrow && styles.recipeCardContainerNarrow,
        ]}
      >
        <RecipeCard
          recipe={item}
          isNarrow={isNarrow}
          buttonShadowOffset={BUTTON_SHADOW_OFFSET}
          buttonShadowColor="#000000"
          buttonShadowPadding="right"
        />
      </View>
    ),
    [isNarrow],
  );

  const clearSearchText = useCallback(() => {
    setSearchText("");
  }, []);

  const keyExtractor = useCallback((item) => item.id.toString(), []);

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MarioRecipeBookBadge size={64} />
      </View>
      <NeoTitle
        text="Mis recetas"
        fontSize={theme.fontSize.xl}
        marginBottom={theme.spacing.sm}
      />

      {/* Buscador neobrutalista con bloque de sombra real */}
      <View style={styles.searchOuterWrap}>
        <View style={styles.searchShadow} />
        <View style={styles.searchContainer}>
          <View style={styles.searchBadgeIcon}>
            <MaterialCommunityIcons
              name="magnify"
              size={22}
              color={theme.colors.ink}
            />
          </View>
          <RetroInput
            placeholder="Buscar receta por nombre..."
            value={searchText}
            onChangeText={setSearchText}
            containerStyle={styles.searchInputContainer}
            style={styles.searchInputText}
          />
          {searchText !== "" ? (
            <Pressable
              style={styles.clearButton}
              onPress={clearSearchText}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name="close-circle"
                size={24}
                color={theme.colors.ink}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Chips de categoría estilo bloques Super Mario */}
      <View style={styles.categoriesBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value;
            const isLightText =
              active &&
              (cat.value === "Otras carnes" || cat.value === "Guisos");

            return (
              <View key={cat.value} style={styles.chipWrap}>
                <View style={styles.chipShadow} />
                <Pressable
                  onPress={() => setSelectedCategory(cat.value)}
                  style={({ pressed }) => [
                    styles.chip,
                    active && { backgroundColor: cat.color },
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                      isLightText && { color: "#FFFFFF" },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <FlashList
        key={`recipes-${numColumns}`}
        data={filteredRecipes}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={numColumns}
        contentContainerStyle={{
          paddingHorizontal: isNarrow ? 10 : 12,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
            onRefresh={onRefresh}
          />
        }
      />
    </View>
  );
};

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
  recipeCardContainer: {
    flex: 1,
    paddingHorizontal: 6,
    width: "100%",
  },
  recipeCardContainerNarrow: {
    flex: undefined,
    paddingHorizontal: 2,
    marginVertical: 4,
  },
  searchOuterWrap: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingRight: 4,
    paddingBottom: 4,
    position: "relative",
  },
  searchShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    ...outline({ width: 3 }),
    backgroundColor: theme.colors.surface,
    height: 48,
  },
  searchBadgeIcon: {
    width: 44,
    height: "100%",
    backgroundColor: theme.colors.primary,
    borderRightWidth: 3,
    borderRightColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchInputContainer: {
    flex: 1,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
    backgroundColor: "transparent",
  },
  searchInputText: {
    paddingLeft: 12,
    paddingRight: 38,
    minHeight: 44,
    fontFamily: theme.fonts.medium,
    fontSize: 14.5,
  },
  clearButton: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: [{ translateY: -12 }],
  },
  categoriesBarWrap: {
    marginBottom: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 8,
  },
  chipWrap: {
    position: "relative",
    paddingRight: 3,
    paddingBottom: 3,
  },
  chipShadow: {
    position: "absolute",
    left: 3,
    top: 3,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  chip: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    ...outline({ width: 2.5 }),
  },
  chipPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
  },
  chipText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: theme.colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chipTextActive: {
    fontFamily: theme.fonts.extrabold,
  },
});

export default MyRecipes;
