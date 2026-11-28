import {
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons as Icon,
} from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { captureRef } from "react-native-view-shot";

import CustomModal from "../components/CustomModal";
import { deleteRecipe, getRecipe, updateRecipe } from "../data/api";
import { hardShadow, outline, theme } from "../utils/theme";

const SHARE_CARD_LAYOUT_WIDTH = 720;
const SHARE_CARD_CAPTURE_WIDTH = 1080;
const SHARE_INGREDIENTS_LIMIT = 8;

const ITEM_COLORS = [
  {
    border: theme.colors.primary,
    bg: "#FFFBEB",
    icon: "silverware-fork-knife",
  },
  { border: theme.colors.secondary, bg: "#F5F0FF", icon: "pot-steam" },
  { border: theme.colors.success, bg: "#EEFBF3", icon: "leaf" },
  { border: theme.colors.accent, bg: "#FFF0F0", icon: "fire" },
];

const CATEGORY_THEMES = {
  Pollo: { bg: theme.colors.primary, text: theme.colors.ink },
  "Pasta & Arroces": { bg: "#FB923C", text: theme.colors.ink },
  Pescados: { bg: "#38BDF8", text: theme.colors.ink },
  Verduras: { bg: theme.colors.success, text: theme.colors.ink },
  "Otras carnes": { bg: theme.colors.accent, text: "#FFFFFF" },
  Guisos: { bg: theme.colors.secondary, text: "#FFFFFF" },
};

const CATEGORIES = Object.keys(CATEGORY_THEMES);

const DEFAULT_CATEGORY_THEME = { bg: theme.colors.secondary, text: "#FFFFFF" };

const SectionHeader = ({ title, color }) => (
  <View style={styles.sectionHeaderWrap}>
    <View style={styles.sectionHeaderShadow} />
    <View style={[styles.sectionHeader, { backgroundColor: color }]}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
      <View style={[styles.rivet, styles.rivetTopLeft]} />
      <View style={[styles.rivet, styles.rivetTopRight]} />
      <View style={[styles.rivet, styles.rivetBottomLeft]} />
      <View style={[styles.rivet, styles.rivetBottomRight]} />
    </View>
  </View>
);

const DetailRecipe = ({ route }) => {
  const { id } = route.params;
  const navigation = useNavigation();
  const [recipe, setRecipe] = useState();
  const [isEditing, setIsEditing] = useState(false);
  const [updatedRecipe, setUpdatedRecipe] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [sharing, setSharing] = useState(false);
  const scrollRef = useRef(null);
  const shareCardRef = useRef(null);

  const shareIngredients = useMemo(
    () =>
      (recipe?.ingredients ?? [])
        .map((item) => (typeof item === "string" ? item : item?.text))
        .filter(Boolean),
    [recipe],
  );

  const sharePreparation = useMemo(
    () =>
      (recipe?.preparation ?? [])
        .map((item) => (typeof item === "string" ? item : item?.text))
        .filter(Boolean),
    [recipe],
  );

  const shareIngredientsPreview = useMemo(
    () => shareIngredients.slice(0, SHARE_INGREDIENTS_LIMIT),
    [shareIngredients],
  );

  const extraIngredientsCount = Math.max(
    0,
    shareIngredients.length - shareIngredientsPreview.length,
  );

  const shareMetaItems = useMemo(
    () =>
      [
        recipe?.time
          ? {
              key: "time",
              family: "ionicons",
              icon: "time-outline",
              value: `${recipe.time} min`,
              backgroundColor: "#FFF9E6",
              borderColor: theme.colors.primary,
            }
          : null,
        recipe?.people
          ? {
              key: "people",
              family: "material",
              icon: "account-group-outline",
              value: `${recipe.people} pers.`,
              backgroundColor: "#EAFAF1",
              borderColor: theme.colors.success,
            }
          : null,
        recipe?.category
          ? {
              key: "category",
              family: "material",
              icon: "tag-outline",
              value: recipe.category,
              backgroundColor: "#FFF0F0",
              borderColor: theme.colors.accent,
            }
          : null,
      ].filter(Boolean),
    [recipe],
  );

  const catTheme = CATEGORY_THEMES[recipe?.category] || DEFAULT_CATEGORY_THEME;

  // Generador de ID único
  const generateUniqueId = useCallback(
    () => `id_${Math.random().toString(36).substr(2, 9)}`,
    [],
  );

  const getListRecipe = useCallback(
    async (id) => {
      const [data] = await getRecipe(id);
      // Asignar IDs únicos a ingredientes y pasos si no los tienen
      const enhancedData = {
        ...data,
        ingredients: data.ingredients.map((ingredient) =>
          typeof ingredient === "string"
            ? { id: generateUniqueId(), text: ingredient }
            : ingredient,
        ),
        preparation: data.preparation.map((step) =>
          typeof step === "string"
            ? { id: generateUniqueId(), text: step }
            : step,
        ),
      };

      setRecipe(enhancedData);
      setUpdatedRecipe(enhancedData);
    },
    [generateUniqueId],
  );

  useEffect(() => {
    getListRecipe(id);
  }, [id, getListRecipe]);

  const showAlert = useCallback(() => {
    setModalVisible(true);
  }, []);

  const handleDelete = useCallback(async () => {
    setModalVisible(false);
    await deleteRecipe(id);
    setSuccessModalVisible(true);
  }, [id]);

  const handleSuccessConfirm = useCallback(() => {
    setSuccessModalVisible(false);
    navigation.navigate("MyRecipes");
  }, [navigation]);

  const handleUpdate = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleSave = useCallback(async () => {
    // Convertir de vuelta a formato simple para guardar
    const simplifiedRecipe = {
      ...updatedRecipe,
      time: Number.parseInt(updatedRecipe.time, 10),
      people: Number.parseInt(updatedRecipe.people, 10),
      ingredients: updatedRecipe.ingredients.map((item) => item.text),
      preparation: updatedRecipe.preparation.map((item) => item.text),
    };

    await updateRecipe(id, simplifiedRecipe);
    setIsEditing(false);
    setUpdateModalVisible(true);
  }, [updatedRecipe, id]);

  const handleUpdateConfirm = useCallback(() => {
    setUpdateModalVisible(false);
    getListRecipe(id);
  }, [getListRecipe, id]);

  const handleIngredientChange = useCallback((text, ingredientId) => {
    setUpdatedRecipe((prev) => {
      const newIngredients = prev.ingredients.map((item) =>
        item.id === ingredientId ? { ...item, text } : item,
      );

      return { ...prev, ingredients: newIngredients };
    });
  }, []);

  const handlePreparationChange = useCallback((text, stepId) => {
    setUpdatedRecipe((prev) => {
      const newPreparation = prev.preparation.map((item) =>
        item.id === stepId ? { ...item, text } : item,
      );

      return { ...prev, preparation: newPreparation };
    });
  }, []);

  const addInput = useCallback(
    (field) => {
      const newItem = { id: generateUniqueId(), text: "" };

      setUpdatedRecipe((prev) => ({
        ...prev,
        [field]: [...(prev[field] || []), newItem],
      }));
    },
    [generateUniqueId],
  );

  const removeInput = useCallback((field, itemId) => {
    setUpdatedRecipe((prev) => {
      const updatedArray = prev[field].filter((item) => item.id !== itemId);

      return {
        ...prev,
        [field]: updatedArray,
      };
    });
  }, []);

  const handleCancel = useCallback(() => {
    setUpdatedRecipe(recipe);
    setIsEditing(false);
  }, [recipe]);

  const handleShare = useCallback(async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(
          "Compartir no disponible",
          "La función de compartir no está disponible en este dispositivo.",
        );

        return;
      }

      setSharing(true);

      if (!shareCardRef.current) {
        throw new Error("Share card not ready");
      }

      const uri = await captureRef(shareCardRef.current, {
        format: "png",
        quality: 1,
        result: "tmpfile",
        backgroundColor: "#FFFFFF",
        width: SHARE_CARD_CAPTURE_WIDTH,
      });

      await Sharing.shareAsync(uri, {
        dialogTitle: `Compartir receta: ${recipe?.name ?? "Receta"}`,
        mimeType: "image/png",
      });
    } catch (e) {
      console.error("Error al compartir receta (imagen)", e);

      // Fallback: compartir como texto si la imagen falla
      try {
        const text = [
          `🍽️ ${recipe?.name ?? "Receta"}`,
          recipe?.time ? `⏱️ Tiempo: ${recipe.time} min` : null,
          recipe?.people ? `👥 Personas: ${recipe.people}` : null,
          recipe?.category ? `🏷️ Categoría: ${recipe.category}` : null,
          "",
          "Ingredientes:",
          ...(recipe?.ingredients ?? []).map((i) => `· ${i.text ?? i}`),
          "",
          "Preparación:",
          ...(recipe?.preparation ?? []).map(
            (s, idx) => `${idx + 1}. ${s.text ?? s}`,
          ),
        ]
          .filter(Boolean)
          .join("\n");

        await Share.share({
          title: `Receta: ${recipe?.name ?? "Receta"}`,
          message: text,
        });
      } catch (e2) {
        console.error("Error al compartir receta (texto)", e2);
        Alert.alert(
          "Error",
          "No se pudo compartir la receta. Inténtalo de nuevo.",
        );
      }
    } finally {
      setSharing(false);
    }
  }, [recipe]);

  const renderDecoratedItem = (item, idx, content) => {
    const colorSet = ITEM_COLORS[idx % ITEM_COLORS.length];

    return (
      <View key={item.id ?? `${content}-${idx}`} style={styles.listItemWrapper}>
        <View style={styles.listItemShadow} />
        <View
          style={[
            styles.readItemCard,
            { backgroundColor: colorSet.bg, borderLeftColor: colorSet.border },
          ]}
        >
          <Text style={styles.listItemText}>{content}</Text>
        </View>
      </View>
    );
  };

  const renderEditableInputRow = ({
    item,
    idx,
    canRemove,
    onRemovePress,
    inputProps = {},
  }) => {
    const colorSet = ITEM_COLORS[idx % ITEM_COLORS.length];

    return (
      <View key={item.id ?? `edit-${idx}`} style={styles.editItemWrapper}>
        <View style={styles.editRowShadow} />
        <View style={styles.editRowCard}>
          <View
            style={[styles.editRowStrip, { backgroundColor: colorSet.border }]}
          />
          <TextInput {...inputProps} style={styles.editRowInput} />
          {canRemove && onRemovePress ? (
            <Pressable
              style={[styles.actionButton, styles.removeButton]}
              onPress={onRemovePress}
              accessibilityLabel="Eliminar fila"
            >
              <Icon name="remove" size={18} color="#FFF" />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screenRoot}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        collapsable={false}
        removeClippedSubviews={false}
      >
        <View style={styles.scrollContent}>
          <StatusBar
            barStyle="dark-content"
            backgroundColor="transparent"
            translucent
          />
          <CustomModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            title="Eliminar receta"
            message="¿Estás seguro de que quieres eliminar esta receta?"
            icon="warning-outline"
            iconColor={theme.colors.danger}
            buttons={[
              {
                text: "Cancelar",
                style: "cancel",
                onPress: () => setModalVisible(false),
              },
              { text: "Eliminar", onPress: handleDelete },
            ]}
          />

          <CustomModal
            visible={successModalVisible}
            onClose={handleSuccessConfirm}
            title="Receta eliminada"
            message="La receta se eliminó correctamente"
            icon="checkmark-circle-outline"
            iconColor={theme.colors.success}
            buttons={[{ text: "Aceptar", onPress: handleSuccessConfirm }]}
          />

          <CustomModal
            visible={updateModalVisible}
            onClose={handleUpdateConfirm}
            title="Receta actualizada"
            message="La receta se actualizó correctamente"
            icon="checkmark-circle-outline"
            iconColor={theme.colors.success}
            buttons={[{ text: "Aceptar", onPress: handleUpdateConfirm }]}
          />
          <View collapsable={false}>
            {recipe && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: recipe.image }}
                  style={styles.image}
                  contentFit="cover"
                  transition={200}
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.4)"]}
                  style={styles.imageOverlay}
                />
                <View
                  style={[
                    styles.imageDivider,
                    { backgroundColor: catTheme.bg },
                  ]}
                />
                {!sharing && (
                  <View style={styles.actionsRow}>
                    <Pressable
                      style={[styles.actionFab, styles.actionFabEdit]}
                      onPress={handleUpdate}
                      accessibilityLabel="Editar receta"
                      activeOpacity={0.85}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={26}
                        color={theme.colors.ink}
                      />
                    </Pressable>
                    {!isEditing && (
                      <Pressable
                        style={[styles.actionFab, styles.actionFabShare]}
                        onPress={handleShare}
                        disabled={sharing}
                        accessibilityLabel="Compartir receta"
                        activeOpacity={0.85}
                      >
                        <MaterialCommunityIcons
                          name="share-variant"
                          size={26}
                          color="#FFFFFF"
                        />
                      </Pressable>
                    )}
                    <Pressable
                      style={[styles.actionFab, styles.actionFabDelete]}
                      onPress={showAlert}
                      accessibilityLabel="Eliminar receta"
                      activeOpacity={0.85}
                    >
                      <MaterialCommunityIcons
                        name="delete"
                        size={26}
                        color="#FFFFFF"
                      />
                    </Pressable>
                  </View>
                )}
              </View>
            )}
            {isEditing && updatedRecipe ? (
              <>
                <Text style={styles.label}>Nombre</Text>
                <TextInput
                  style={styles.input}
                  value={updatedRecipe.name || ""}
                  onChangeText={(text) =>
                    setUpdatedRecipe({ ...updatedRecipe, name: text })
                  }
                />
                <Text style={styles.label}>Categoría</Text>
                <View style={styles.categoryChipsRow}>
                  {CATEGORIES.map((cat) => {
                    const chipTheme = CATEGORY_THEMES[cat];
                    const selected = updatedRecipe.category === cat;

                    return (
                      <Pressable
                        key={cat}
                        onPress={() =>
                          setUpdatedRecipe({ ...updatedRecipe, category: cat })
                        }
                        style={[
                          styles.categoryChip,
                          selected && { backgroundColor: chipTheme.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryChipText,
                            selected && { color: chipTheme.text },
                          ]}
                        >
                          {cat}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={styles.label}>Tiempo (min)</Text>
                <TextInput
                  style={styles.input}
                  value={
                    updatedRecipe.time ? updatedRecipe.time.toString() : "0"
                  }
                  onChangeText={(text) =>
                    setUpdatedRecipe({
                      ...updatedRecipe,
                      time: Number.parseInt(text, 10) || 0,
                    })
                  }
                  keyboardType="numeric"
                  autoCorrect={false}
                  autoCapitalize="none"
                />
                <Text style={styles.label}>Imagen (URL)</Text>
                <TextInput
                  style={[styles.input, styles.imageUrlInput]}
                  value={updatedRecipe.image || ""}
                  onChangeText={(text) =>
                    setUpdatedRecipe({ ...updatedRecipe, image: text.trim() })
                  }
                  autoCorrect={false}
                  autoCapitalize="none"
                  keyboardType="url"
                  textContentType="URL"
                  selectTextOnFocus
                  multiline
                  numberOfLines={3}
                  scrollEnabled={false}
                  placeholder="https://ejemplo.com/imagen.jpg"
                />
                <Text style={styles.label}>Personas</Text>
                <TextInput
                  style={styles.input}
                  value={
                    updatedRecipe.people ? updatedRecipe.people.toString() : "1"
                  }
                  onChangeText={(text) =>
                    setUpdatedRecipe({
                      ...updatedRecipe,
                      people: Number.parseInt(text, 10) || 1,
                    })
                  }
                  keyboardType="numeric"
                  autoCorrect={false}
                  autoCapitalize="none"
                />
                <SectionHeader
                  title="Ingredientes"
                  color={theme.colors.secondary}
                />
                {updatedRecipe?.ingredients?.map((ingredient, idx) =>
                  renderEditableInputRow({
                    item: ingredient,
                    idx,
                    canRemove: (updatedRecipe?.ingredients?.length ?? 0) > 1,
                    onRemovePress: () =>
                      removeInput("ingredients", ingredient.id),
                    inputProps: {
                      value: ingredient.text,
                      onChangeText: (text) =>
                        handleIngredientChange(text, ingredient.id),
                      multiline: true,
                    },
                  }),
                )}
                <Pressable
                  style={({ pressed }) => [
                    styles.addItemButton,
                    pressed && styles.addItemButtonPressed,
                  ]}
                  onPress={() => addInput("ingredients")}
                >
                  <View style={styles.saveButtonShine} />
                  <Icon name="add" size={18} color={theme.colors.ink} />
                  <Text style={styles.addItemButtonText}>
                    Añadir ingrediente
                  </Text>
                </Pressable>
                <SectionHeader
                  title="Preparación"
                  color={theme.colors.success}
                />
                {updatedRecipe?.preparation?.map((step, idx) =>
                  renderEditableInputRow({
                    item: step,
                    idx,
                    canRemove: (updatedRecipe?.preparation?.length ?? 0) > 1,
                    onRemovePress: () => removeInput("preparation", step.id),
                    inputProps: {
                      value: step.text,
                      onChangeText: (text) =>
                        handlePreparationChange(text, step.id),
                      multiline: true,
                      blurOnSubmit: true,
                      onSubmitEditing: () => {},
                    },
                  }),
                )}
                <Pressable
                  style={({ pressed }) => [
                    styles.addItemButton,
                    pressed && styles.addItemButtonPressed,
                  ]}
                  onPress={() => addInput("preparation")}
                >
                  <View style={styles.saveButtonShine} />
                  <Icon name="add" size={18} color={theme.colors.ink} />
                  <Text style={styles.addItemButtonText}>Añadir paso</Text>
                </Pressable>
                <View style={styles.editButtonsRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.cancelButton,
                      pressed && styles.saveButtonPressed,
                    ]}
                    onPress={handleCancel}
                  >
                    <View style={styles.saveButtonShine} />
                    <MaterialCommunityIcons
                      name="close"
                      size={20}
                      color="#FFFFFF"
                    />
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.saveButton,
                      pressed && styles.saveButtonPressed,
                    ]}
                    onPress={handleSave}
                  >
                    <View style={styles.saveButtonShine} />
                    <MaterialCommunityIcons
                      name="content-save"
                      size={20}
                      color={theme.colors.ink}
                    />
                    <Text style={styles.buttonText}>Guardar</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              recipe && (
                <>
                  <Text style={styles.title}>{recipe.name}</Text>
                  <View style={styles.metaRow}>
                    <View style={[styles.metaCard, styles.metaPrimary]}>
                      <Ionicons
                        name="time-outline"
                        size={20}
                        color={theme.colors.ink}
                      />
                      <Text style={styles.metaText}>{recipe.time} min</Text>
                    </View>
                    <View style={[styles.metaCard, styles.metaSuccess]}>
                      <MaterialCommunityIcons
                        name="account-group-outline"
                        size={20}
                        color={theme.colors.ink}
                      />
                      <Text style={styles.metaText}>{recipe.people} pers.</Text>
                    </View>
                    {!!recipe.category && (
                      <View
                        style={[
                          styles.metaCard,
                          styles.metaAccent,
                          { borderLeftColor: catTheme.bg },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="tag-outline"
                          size={20}
                          color={theme.colors.ink}
                        />
                        <Text style={styles.metaText} numberOfLines={1}>
                          {recipe.category}
                        </Text>
                      </View>
                    )}
                  </View>
                </>
              )
            )}
            {!isEditing && recipe && (
              <>
                <SectionHeader
                  title="Ingredientes"
                  color={theme.colors.secondary}
                />
                <View style={styles.containerIngredientsInstructions}>
                  {recipe.ingredients?.map((ingredient, idx) =>
                    renderDecoratedItem(
                      ingredient,
                      idx,
                      `· ${ingredient.text}`,
                    ),
                  )}
                </View>
                <View style={styles.sectionDivider} />
                <SectionHeader
                  title="Preparación"
                  color={theme.colors.success}
                />
                <View style={styles.containerIngredientsInstructions}>
                  {recipe.preparation?.map((step, idx) =>
                    renderDecoratedItem(step, idx, `${idx + 1}. ${step.text}`),
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </ScrollView>
      {recipe ? (
        <View style={styles.shareCaptureHost} pointerEvents="none">
          <View ref={shareCardRef} collapsable={false} style={styles.shareCard}>
            <View style={styles.shareHero}>
              {recipe.image ? (
                <Image
                  source={{ uri: recipe.image }}
                  style={styles.shareHeroImage}
                  contentFit="cover"
                  transition={0}
                />
              ) : (
                <View style={styles.shareHeroPlaceholder} />
              )}
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.58)"]}
                style={styles.shareHeroOverlay}
              />
              {recipe.category ? (
                <View
                  style={[
                    styles.shareCategoryBadge,
                    { backgroundColor: catTheme.bg },
                  ]}
                >
                  <Text
                    style={[styles.shareCategoryText, { color: catTheme.text }]}
                    numberOfLines={1}
                  >
                    {recipe.category}
                  </Text>
                </View>
              ) : null}
              <View style={styles.shareTitleWrap}>
                <Text style={styles.shareTitleText} numberOfLines={2}>
                  {recipe.name}
                </Text>
              </View>
            </View>

            <View style={styles.shareContent}>
              <View style={styles.shareMetaRow}>
                {shareMetaItems.map((item) => (
                  <View
                    key={item.key}
                    style={[
                      styles.shareMetaCard,
                      {
                        backgroundColor: item.backgroundColor,
                        borderLeftColor: item.borderColor,
                      },
                    ]}
                  >
                    {item.family === "ionicons" ? (
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={theme.colors.ink}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={20}
                        color={theme.colors.ink}
                      />
                    )}
                    <Text style={styles.shareMetaText} numberOfLines={1}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.shareSectionsRow}>
                <View style={styles.shareSectionColumn}>
                  <View style={styles.shareSectionHeader}>
                    <Text style={styles.shareSectionHeaderText}>
                      Ingredientes
                    </Text>
                  </View>
                  <View style={styles.shareSectionCard}>
                    {shareIngredientsPreview.map((ingredient, idx) => (
                      <Text
                        key={`share-ingredient-${idx}`}
                        style={styles.shareSectionItem}
                      >
                        {`· ${ingredient}`}
                      </Text>
                    ))}
                    {extraIngredientsCount > 0 ? (
                      <Text style={styles.shareOverflowText}>
                        {`+ ${extraIngredientsCount} más`}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.shareSectionSpacer} />

                <View style={styles.shareSectionColumn}>
                  <View
                    style={[
                      styles.shareSectionHeader,
                      styles.shareSectionHeaderAlt,
                    ]}
                  >
                    <Text style={styles.shareSectionHeaderText}>
                      Preparación
                    </Text>
                  </View>
                  <View style={styles.shareSectionCard}>
                    {sharePreparation.map((step, idx) => (
                      <Text
                        key={`share-step-${idx}`}
                        style={styles.shareSectionItem}
                      >
                        {`${idx + 1}. ${step}`}
                      </Text>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.shareFooter}>
                <Text style={styles.shareFooterText}>Que comemos hoy</Text>
              </View>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
};

export default DetailRecipe;

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    position: "relative",
  },
  container: {
    flexGrow: 1,
    backgroundColor: "transparent",
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 320,
    overflow: "hidden",
    borderRadius: 0,
    marginBottom: 25,
    backgroundColor: theme.colors.surface,
    ...outline({ width: 4 }),
    ...hardShadow({ x: 5, y: 5, elevation: 10 }),
    borderWidth: 4,
    borderColor: theme.colors.border,
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  actionsRow: {
    position: "absolute",
    bottom: 18,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  actionFab: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
  },
  actionFabEdit: {
    backgroundColor: theme.colors.primary,
  },
  actionFabShare: {
    backgroundColor: theme.colors.secondary,
  },
  actionFabDelete: {
    backgroundColor: theme.colors.danger,
  },
  imageOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "50%",
  },
  imageDivider: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 6,
    backgroundColor: theme.colors.primary,
  },
  title: {
    fontSize: 34,
    fontFamily: theme.fonts.extrabold,
    marginVertical: 20,
    color: theme.colors.textDark,
    textAlign: "center",
    width: "100%",
    textShadowColor: theme.colors.border,
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 0,
    letterSpacing: 1.2,
  },
  sectionHeaderWrap: {
    position: "relative",
    width: "100%",
    marginTop: 25,
    marginBottom: 16,
    zIndex: 10,
  },
  sectionHeaderShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: -4,
    bottom: -4,
    backgroundColor: theme.colors.border,
  },
  sectionHeader: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    ...outline({ width: 3 }),
  },
  sectionHeaderText: {
    fontSize: theme.fontSize.xl,
    fontFamily: theme.fonts.bold,
    color: "#FFFFFF",
    textAlign: "left",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    textShadowColor: theme.colors.border,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  rivet: {
    position: "absolute",
    width: 8,
    height: 8,
    backgroundColor: theme.colors.border,
  },
  rivetTopLeft: {
    top: 5,
    left: 5,
  },
  rivetTopRight: {
    top: 5,
    right: 5,
  },
  rivetBottomLeft: {
    bottom: 5,
    left: 5,
  },
  rivetBottomRight: {
    bottom: 5,
    right: 5,
  },
  containerIngredientsInstructions: {
    paddingHorizontal: 10,
    marginBottom: 25,
    width: "100%",
    overflow: "hidden",
  },
  sectionDivider: {
    width: "100%",
    height: 4,
    backgroundColor: theme.colors.border,
    marginVertical: 20,
    ...hardShadow({ x: 2, y: 2, elevation: 4 }),
  },
  listItemWrapper: {
    position: "relative",
    width: "100%",
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 25,
  },
  metaCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surfaceAlt,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 0,
    marginHorizontal: 8,
    marginVertical: 8,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 7 }),
  },
  listItemText: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.regular,
    fontSize: 17,
    lineHeight: 24,
    position: "relative",
    zIndex: 1,
  },
  readItemCard: {
    position: "relative",
    overflow: "hidden",
    paddingVertical: 12,
    paddingHorizontal: 16,
    paddingLeft: 20,
    borderRadius: 0,
    borderLeftWidth: 8,
    borderLeftColor: theme.colors.border,
    ...outline({ width: 3 }),
  },
  listItemShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: -4,
    bottom: -4,
    backgroundColor: theme.colors.border,
  },
  editItemWrapper: {
    width: "100%",
    marginBottom: 16,
    paddingRight: 4,
  },
  metaText: {
    marginLeft: 8,
    color: theme.colors.ink,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
  },
  metaPrimary: {
    borderLeftWidth: 8,
    borderLeftColor: theme.colors.primary,
    backgroundColor: "#FFF9E6",
  },
  metaSuccess: {
    borderLeftWidth: 8,
    borderLeftColor: theme.colors.success,
    backgroundColor: "#EAFAF1",
  },
  metaAccent: {
    borderLeftWidth: 8,
    borderLeftColor: theme.colors.accent,
    backgroundColor: "#FFF0F0",
  },
  input: {
    minHeight: 50,
    marginBottom: 15,
    paddingHorizontal: 15,
    paddingVertical: 10,
    width: "100%",
    fontSize: 16,
    backgroundColor: theme.colors.surface,
    color: theme.colors.textDark,
    borderRadius: 0,
    alignSelf: "flex-start",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 6 }),
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.success,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 0,
    overflow: "hidden",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
  },
  saveButtonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  saveButtonShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  label: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 15,
    width: "100%",
    color: theme.colors.textDark,
  },
  categoryChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  categoryChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 10,
    marginBottom: 10,
    backgroundColor: theme.colors.surface,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 5 }),
  },
  categoryChipText: {
    fontFamily: theme.fonts.bold,
    fontSize: 13,
    color: theme.colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  editButtonsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
    marginTop: 24,
    marginBottom: 34,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.danger,
    paddingVertical: 12,
    paddingHorizontal: 22,
    overflow: "hidden",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
  },
  cancelButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  editRowShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: -4,
    bottom: -4,
    backgroundColor: theme.colors.border,
  },
  editRowCard: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: theme.colors.surface,
    overflow: "hidden",
    ...outline({ width: 3 }),
  },
  editRowStrip: {
    width: 10,
  },
  editRowInput: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textDark,
    textAlignVertical: "top",
  },
  addItemButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    alignSelf: "flex-start",
    backgroundColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 10,
    overflow: "hidden",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 6 }),
  },
  addItemButtonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  addItemButtonText: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  imageUrlInput: {
    width: "100%",
    minHeight: 60,
    paddingVertical: 12,
    textAlignVertical: "top",
    lineHeight: 20,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 0,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 8,
    alignSelf: "center",
    ...outline({ width: 3 }),
  },
  removeButton: {
    backgroundColor: theme.colors.danger,
  },
  buttonText: {
    color: theme.colors.ink,
    fontSize: 18,
    fontWeight: "bold",
  },
  shareCaptureHost: {
    position: "absolute",
    left: -10000,
    top: 0,
    width: SHARE_CARD_LAYOUT_WIDTH,
  },
  shareCard: {
    width: SHARE_CARD_LAYOUT_WIDTH,
    backgroundColor: theme.colors.surface,
    overflow: "hidden",
    ...outline({ width: 4 }),
    ...hardShadow({ x: 6, y: 6, elevation: 12 }),
  },
  shareHero: {
    width: "100%",
    height: 300,
    position: "relative",
    backgroundColor: theme.colors.surfaceElevated,
  },
  shareHeroImage: {
    width: "100%",
    height: "100%",
  },
  shareHeroPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: theme.colors.surfaceElevated,
  },
  shareHeroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "58%",
  },
  shareCategoryBadge: {
    position: "absolute",
    top: 22,
    left: 22,
    backgroundColor: theme.colors.secondary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    maxWidth: "72%",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 6 }),
  },
  shareCategoryText: {
    color: "#FFFFFF",
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  shareTitleWrap: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 24,
  },
  shareTitleText: {
    color: "#FFFFFF",
    fontFamily: theme.fonts.extrabold,
    fontSize: 36,
    lineHeight: 42,
    textShadowColor: "rgba(0,0,0,0.75)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  shareContent: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 26,
    backgroundColor: theme.colors.background,
  },
  shareMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 18,
  },
  shareMetaCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 12,
    marginBottom: 12,
    borderLeftWidth: 8,
    ...outline({ width: 3 }),
  },
  shareMetaText: {
    marginLeft: 8,
    color: theme.colors.ink,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    maxWidth: 180,
  },
  shareSectionsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  shareSectionColumn: {
    flex: 1,
  },
  shareSectionSpacer: {
    width: 16,
  },
  shareSectionHeader: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 10,
    paddingHorizontal: 14,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 3, y: 3, elevation: 6 }),
    marginBottom: 12,
  },
  shareSectionHeaderAlt: {
    backgroundColor: theme.colors.success,
  },
  shareSectionHeaderText: {
    color: "#FFFFFF",
    fontFamily: theme.fonts.bold,
    fontSize: 18,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  shareSectionCard: {
    minHeight: 220,
    backgroundColor: theme.colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 16,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
  },
  shareSectionItem: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.regular,
    fontSize: 17,
    lineHeight: 24,
    marginBottom: 10,
  },
  shareOverflowText: {
    marginTop: 4,
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
  },
  shareFooter: {
    marginTop: 20,
    alignItems: "center",
    paddingTop: 18,
    borderTopWidth: 3,
    borderTopColor: theme.colors.border,
  },
  shareFooterText: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
