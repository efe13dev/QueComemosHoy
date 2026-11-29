import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { saveRecipe } from "../data/api";
import { hardShadow, outline, theme } from "../utils/theme";

import CustomModal from "./CustomModal";
import NeoDropdown from "./ui/NeoDropdown";
import RetroInput from "./ui/RetroInput";

const DEFAULT_IMAGE =
  "https://i.pinimg.com/564x/5d/fb/70/5dfb70fe26266074c99911272330eb03.jpg";

const CATEGORY_OPTIONS = [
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

const CATEGORY_COLOR_MAP = CATEGORY_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.color;

  return acc;
}, {});

const createInitialRecipe = () => ({
  name: "",
  category: "",
  time: "",
  image: "",
  people: "",
  ingredients: [{ id: `ing-${Date.now()}`, text: "" }],
  preparation: [{ id: `prep-${Date.now()}`, text: "" }],
});

const FieldLabel = ({ icon, text, badgeColor = theme.colors.primary }) => (
  <View style={styles.fieldLabelRow}>
    <View style={[styles.fieldIconBadge, { backgroundColor: badgeColor }]}>
      <MaterialCommunityIcons name={icon} size={14} color={theme.colors.ink} />
    </View>
    <Text style={styles.fieldLabelText}>{text}</Text>
  </View>
);

const SectionBanner = ({ icon, title, count, color }) => (
  <View style={styles.bannerWrap}>
    <View style={styles.bannerShadow} />
    <View style={[styles.banner, { backgroundColor: color }]}>
      <View style={styles.bannerTopShine} />
      <View style={[styles.rivet, styles.rivetTL]} />
      <View style={[styles.rivet, styles.rivetTR]} />
      <View style={[styles.rivet, styles.rivetBL]} />
      <View style={[styles.rivet, styles.rivetBR]} />
      <View style={styles.bannerContent}>
        <View style={styles.bannerTitleRow}>
          <MaterialCommunityIcons name={icon} size={20} color="#FFFFFF" />
          <Text style={styles.bannerTitle}>{title}</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{count}</Text>
        </View>
      </View>
    </View>
  </View>
);

const AddFormRecipe = () => {
  const [recipe, setRecipe] = useState(createInitialRecipe);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryPressed, setCategoryPressed] = useState(false);
  const [submitPressed, setSubmitPressed] = useState(false);
  const inputRefs = useRef({});
  const pendingFocusIdRef = useRef(null);

  useEffect(() => {
    const targetId = pendingFocusIdRef.current;

    if (!targetId) return;

    const targetInput = inputRefs.current[targetId];

    if (targetInput) {
      pendingFocusIdRef.current = null;
      const timer = setTimeout(() => {
        targetInput.focus?.();
      }, 60);

      return () => clearTimeout(timer);
    }
  }, [recipe.ingredients, recipe.preparation]);

  const categoryAccent =
    CATEGORY_COLOR_MAP[recipe.category] || theme.colors.primary;

  const handleChange = (name, value, index) => {
    if (name === "ingredients" || name === "preparation") {
      const updatedArray = [...recipe[name]];

      updatedArray[index] = { ...updatedArray[index], text: value };
      setRecipe({ ...recipe, [name]: updatedArray });
    } else if (name === "time" || name === "people") {
      // Solo permitir dígitos en campos numéricos
      const digitsOnly = value.replace(/[^0-9]/g, "");

      setRecipe({ ...recipe, [name]: digitsOnly });
    } else {
      setRecipe({ ...recipe, [name]: value });
    }
  };

  const addInput = (name) => {
    const prefix = name === "ingredients" ? "ing" : "prep";
    const newId = `${prefix}-${Date.now()}-${recipe[name].length}`;

    pendingFocusIdRef.current = newId;
    setRecipe((prev) => ({
      ...prev,
      [name]: [
        ...prev[name],
        {
          id: newId,
          text: "",
        },
      ],
    }));
  };

  const removeInput = (name, index) => {
    if (recipe[name].length <= 1) {
      // Si solo queda 1 fila, simplemente limpiamos su texto
      handleChange(name, "", 0);

      return;
    }

    const updatedArray = [...recipe[name]];

    updatedArray.splice(index, 1);
    setRecipe({ ...recipe, [name]: updatedArray });
  };

  const resetForm = () => {
    setRecipe(createInitialRecipe());
  };

  const validIngredients = useMemo(
    () => recipe.ingredients.map((i) => i.text.trim()).filter(Boolean),
    [recipe.ingredients],
  );

  const validPreparation = useMemo(
    () => recipe.preparation.map((s) => s.text.trim()).filter(Boolean),
    [recipe.preparation],
  );

  const isFormValid =
    Boolean(recipe.name?.trim()) &&
    Boolean(recipe.category) &&
    Boolean(recipe.time?.trim()) &&
    Boolean(recipe.people?.trim()) &&
    validIngredients.length > 0 &&
    validPreparation.length > 0;

  const hasImageUrl = /^https?:\/\/.+\..+/i.test(recipe.image.trim());

  const handleSubmit = async () => {
    if (!isFormValid || isSubmitting) return;

    try {
      setIsSubmitting(true);

      const recipeToSave = {
        ...recipe,
        name: recipe.name.trim(),
        time: recipe.time.trim(),
        people: recipe.people.trim(),
        image: recipe.image.trim() || DEFAULT_IMAGE,
        ingredients: validIngredients,
        preparation: validPreparation,
      };

      await saveRecipe(recipeToSave);
      setSuccessModalVisible(true);
    } catch (error) {
      console.error(error);
      setErrorModalVisible(true);
    } finally {
      setIsSubmitting(false);
      setSubmitPressed(false);
    }
  };

  const handleSuccessConfirm = () => {
    setSuccessModalVisible(false);
    resetForm();
  };

  return (
    <View style={styles.formContainer}>
      <CustomModal
        visible={successModalVisible}
        onClose={handleSuccessConfirm}
        title="¡Receta añadida!"
        message="La receta se ha guardado correctamente en tu recetario."
        icon="checkmark-circle"
        iconColor={theme.colors.success}
        buttons={[{ text: "Aceptar", onPress: handleSuccessConfirm }]}
      />

      <CustomModal
        visible={errorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title="Error al guardar"
        message="No se pudo guardar la receta. Revisa tu conexión e inténtalo de nuevo."
        icon="alert-circle"
        iconColor={theme.colors.danger}
      />

      {/* PANEL 1: Datos principales de la receta */}
      <View style={styles.panelWrap}>
        <View style={styles.panelShadow} />
        <View style={styles.panel}>
          <View style={styles.panelHeaderBar}>
            <View style={styles.panelRivetRow}>
              <View style={styles.panelRivet} />
              <View style={styles.panelRivet} />
            </View>
          </View>

          {/* Nombre de la receta */}
          <View style={styles.fieldGroup}>
            <FieldLabel
              icon="silverware-fork-knife"
              text="Nombre del plato"
              badgeColor={theme.colors.primary}
            />
            <View style={styles.inputBoxWrap}>
              <View style={styles.inputBoxShadow} />
              <RetroInput
                placeholder="Ej: Pollo al horno con patatas"
                value={recipe.name}
                onChangeText={(value) => handleChange("name", value)}
                returnKeyType="next"
                containerStyle={styles.cleanInputContainer}
                style={styles.singleLineInput}
              />
            </View>
          </View>

          {/* Categoría */}
          <View style={styles.fieldGroup}>
            <FieldLabel
              icon="tag-multiple"
              text="Categoría"
              badgeColor={categoryAccent}
            />
            <View style={styles.inputBoxWrap}>
              <View
                style={[
                  styles.inputBoxShadow,
                  categoryPressed && styles.inputBoxShadowPressed,
                ]}
              />
              <View
                style={[
                  styles.selectBox,
                  categoryPressed && styles.selectBoxPressed,
                ]}
              >
                <View
                  style={[
                    styles.selectLeftStripe,
                    { backgroundColor: categoryAccent },
                  ]}
                />
                <NeoDropdown
                  value={recipe.category}
                  items={CATEGORY_OPTIONS}
                  placeholder="Selecciona una categoría..."
                  modalTitle="Selecciona categoría"
                  onValueChange={(value) => handleChange("category", value)}
                  accentColor={categoryAccent}
                  onPressIn={() => setCategoryPressed(true)}
                  onPressOut={() => setCategoryPressed(false)}
                />
              </View>
            </View>
          </View>

          {/* Fila doble: Tiempo (min) y Comensales */}
          <View style={styles.twoColsRow}>
            <View style={styles.colHalf}>
              <FieldLabel
                icon="clock-outline"
                text="Tiempo (min)"
                badgeColor={theme.colors.sky}
              />
              <View style={styles.inputBoxWrap}>
                <View style={styles.inputBoxShadow} />
                <View style={styles.iconInputBox}>
                  <View
                    style={[
                      styles.inlineUnitBadge,
                      { backgroundColor: theme.colors.sky },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="timer-outline"
                      size={18}
                      color={theme.colors.ink}
                    />
                  </View>
                  <RetroInput
                    placeholder="Ej: 30"
                    value={recipe.time}
                    keyboardType="number-pad"
                    maxLength={4}
                    onChangeText={(value) => handleChange("time", value)}
                    containerStyle={styles.inlineInputContainer}
                    style={styles.inlineInputText}
                  />
                </View>
              </View>
            </View>

            <View style={styles.colHalf}>
              <FieldLabel
                icon="account-group"
                text="Personas"
                badgeColor="#F472B6"
              />
              <View style={styles.inputBoxWrap}>
                <View style={styles.inputBoxShadow} />
                <View style={styles.iconInputBox}>
                  <View
                    style={[
                      styles.inlineUnitBadge,
                      { backgroundColor: "#F472B6" },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="account-multiple"
                      size={18}
                      color={theme.colors.ink}
                    />
                  </View>
                  <RetroInput
                    placeholder="Ej: 4"
                    value={recipe.people}
                    keyboardType="number-pad"
                    maxLength={2}
                    onChangeText={(value) => handleChange("people", value)}
                    containerStyle={styles.inlineInputContainer}
                    style={styles.inlineInputText}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Imagen URL (Opcional) con vista previa */}
          <View style={styles.fieldGroupLast}>
            <FieldLabel
              icon="image-outline"
              text="URL de imagen (opcional)"
              badgeColor="#FB923C"
            />
            <View style={styles.inputBoxWrap}>
              <View style={styles.inputBoxShadow} />
              <View style={styles.urlInputRow}>
                <RetroInput
                  placeholder="https://ejemplo.com/foto.jpg"
                  value={recipe.image}
                  onChangeText={(value) => handleChange("image", value)}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  textContentType="URL"
                  selectTextOnFocus
                  containerStyle={styles.inlineInputContainer}
                  style={[
                    styles.singleLineInput,
                    recipe.image ? styles.urlInputWithClear : null,
                  ]}
                />
                {recipe.image !== "" ? (
                  <Pressable
                    style={styles.clearUrlBtn}
                    onPress={() => handleChange("image", "")}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={22}
                      color={theme.colors.ink}
                    />
                  </Pressable>
                ) : null}
              </View>
            </View>

            {hasImageUrl ? (
              <View style={styles.previewWrap}>
                <View style={styles.previewShadow} />
                <View style={styles.previewBox}>
                  <Image
                    source={{ uri: recipe.image.trim() }}
                    style={styles.previewImage}
                    contentFit="cover"
                  />
                  <View style={styles.previewTag}>
                    <Text style={styles.previewTagText}>VISTA PREVIA</Text>
                  </View>
                </View>
              </View>
            ) : (
              <Text style={styles.helperText}>
                Si lo dejas vacío, se usará una ilustración por defecto.
              </Text>
            )}
          </View>

          <View style={styles.panelBottomRivetRow}>
            <View style={styles.panelRivet} />
            <View style={styles.panelRivet} />
          </View>
        </View>
      </View>

      {/* PANEL 2: Ingredientes */}
      <SectionBanner
        icon="format-list-bulleted"
        title="Ingredientes"
        count={validIngredients.length}
        color={theme.colors.secondary}
      />

      <View style={styles.listSection}>
        {recipe.ingredients.map((ingredient, index) => (
          <View key={ingredient.id} style={styles.itemRow}>
            <View style={styles.itemInputWrap}>
              <View style={styles.inputBoxShadow} />
              <View style={styles.numberedInputBox}>
                <View
                  style={[
                    styles.numberBadge,
                    { backgroundColor: theme.colors.primary },
                  ]}
                >
                  <Text style={styles.numberBadgeText}>{index + 1}</Text>
                </View>
                <RetroInput
                  inputRef={(el) => {
                    if (el) {
                      inputRefs.current[ingredient.id] = el;
                    } else {
                      delete inputRefs.current[ingredient.id];
                    }
                  }}
                  containerStyle={styles.inlineInputContainer}
                  style={styles.multilineItemInput}
                  placeholder={`Ingrediente ${index + 1} (ej: 200g de arroz)`}
                  value={ingredient.text}
                  onChangeText={(value) =>
                    handleChange("ingredients", value, index)
                  }
                  autoGrow
                />
              </View>
            </View>

            {(recipe.ingredients.length > 1 || ingredient.text !== "") && (
              <View style={styles.deleteBtnWrap}>
                <View style={styles.deleteBtnShadow} />
                <Pressable
                  style={({ pressed }) => [
                    styles.deleteBtn,
                    pressed && styles.deleteBtnPressed,
                  ]}
                  onPress={() => removeInput("ingredients", index)}
                  accessibilityLabel={`Eliminar ingrediente ${index + 1}`}
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={19}
                    color="#FFFFFF"
                  />
                </Pressable>
              </View>
            )}
          </View>
        ))}

        <View style={styles.addRowBtnWrap}>
          <View style={styles.addRowBtnShadow} />
          <Pressable
            style={({ pressed }) => [
              styles.addRowBtn,
              pressed && styles.addRowBtnPressed,
            ]}
            onPress={() => addInput("ingredients")}
          >
            <MaterialCommunityIcons
              name="plus-box"
              size={20}
              color={theme.colors.ink}
            />
            <Text style={styles.addRowBtnText}>Añadir otro ingrediente</Text>
          </Pressable>
        </View>
      </View>

      {/* PANEL 3: Pasos de Preparación */}
      <SectionBanner
        icon="chef-hat"
        title="Preparación"
        count={validPreparation.length}
        color={theme.colors.success}
      />

      <View style={styles.listSection}>
        {recipe.preparation.map((step, index) => (
          <View key={step.id} style={styles.itemRow}>
            <View style={styles.itemInputWrap}>
              <View style={styles.inputBoxShadow} />
              <View style={styles.numberedInputBox}>
                <View
                  style={[
                    styles.numberBadge,
                    { backgroundColor: theme.colors.success },
                  ]}
                >
                  <Text style={styles.numberBadgeText}>{index + 1}</Text>
                </View>
                <RetroInput
                  inputRef={(el) => {
                    if (el) {
                      inputRefs.current[step.id] = el;
                    } else {
                      delete inputRefs.current[step.id];
                    }
                  }}
                  containerStyle={styles.inlineInputContainer}
                  style={styles.multilineItemInput}
                  placeholder={`Describe el paso ${index + 1}...`}
                  value={step.text}
                  onChangeText={(value) =>
                    handleChange("preparation", value, index)
                  }
                  autoGrow
                />
              </View>
            </View>

            {(recipe.preparation.length > 1 || step.text !== "") && (
              <View style={styles.deleteBtnWrap}>
                <View style={styles.deleteBtnShadow} />
                <Pressable
                  style={({ pressed }) => [
                    styles.deleteBtn,
                    pressed && styles.deleteBtnPressed,
                  ]}
                  onPress={() => removeInput("preparation", index)}
                  accessibilityLabel={`Eliminar paso ${index + 1}`}
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={19}
                    color="#FFFFFF"
                  />
                </Pressable>
              </View>
            )}
          </View>
        ))}

        <View style={styles.addRowBtnWrap}>
          <View style={styles.addRowBtnShadow} />
          <Pressable
            style={({ pressed }) => [
              styles.addRowBtn,
              styles.addRowBtnStep,
              pressed && styles.addRowBtnPressed,
            ]}
            onPress={() => addInput("preparation")}
          >
            <MaterialCommunityIcons
              name="plus-box"
              size={20}
              color={theme.colors.ink}
            />
            <Text style={styles.addRowBtnText}>Añadir otro paso</Text>
          </Pressable>
        </View>
      </View>

      {/* BOTÓN FINAL DE GUARDAR RECETA */}
      <View style={styles.submitWrap}>
        <View
          style={[
            styles.submitShadow,
            (submitPressed || isSubmitting) && styles.submitShadowPressed,
            (!isFormValid || isSubmitting) && styles.submitShadowDisabled,
          ]}
        />
        <Pressable
          style={[
            styles.submitButton,
            (submitPressed || isSubmitting) && styles.submitButtonPressed,
            (!isFormValid || isSubmitting) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          onPressIn={() => setSubmitPressed(true)}
          onPressOut={() => setSubmitPressed(false)}
          disabled={!isFormValid || isSubmitting}
        >
          <View style={styles.submitTopHighlight} />
          <View style={styles.submitRow}>
            <MaterialCommunityIcons
              name={isSubmitting ? "progress-clock" : "content-save-check"}
              size={22}
              color={
                !isFormValid || isSubmitting
                  ? theme.colors.textMuted
                  : theme.colors.ink
              }
            />
            <Text
              style={[
                styles.submitText,
                (!isFormValid || isSubmitting) && styles.submitTextDisabled,
              ]}
            >
              {isSubmitting ? "Guardando receta..." : "Guardar receta"}
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    gap: 16,
    alignItems: "stretch",
  },

  // Panel principal estilo bloque arcade
  panelWrap: {
    position: "relative",
    paddingRight: 5,
    paddingBottom: 5,
  },
  panelShadow: {
    position: "absolute",
    left: 5,
    top: 5,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  panel: {
    backgroundColor: theme.colors.surfaceAlt,
    padding: theme.spacing.md,
    ...outline({ width: 3.5 }),
    ...hardShadow({ x: 4, y: 4, elevation: 6 }),
  },
  panelHeaderBar: {
    height: 14,
    backgroundColor: theme.colors.primary,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.md,
    marginHorizontal: -theme.spacing.md,
    marginTop: -theme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  panelRivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  panelBottomRivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: -4,
  },
  panelRivet: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: theme.colors.border,
  },

  // Campos y etiquetas
  fieldGroup: {
    marginBottom: 14,
  },
  fieldGroupLast: {
    marginBottom: 4,
  },
  fieldLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 6,
  },
  fieldIconBadge: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    ...outline({ width: 2 }),
  },
  fieldLabelText: {
    fontSize: 12.5,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },

  // Cajas de input con sombra dura negra
  inputBoxWrap: {
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
  },
  inputBoxShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  inputBoxShadowPressed: {
    left: 2,
    top: 2,
  },
  cleanInputContainer: {
    shadowOpacity: 0,
    elevation: 0,
    backgroundColor: theme.colors.surface,
    ...outline({ width: 3 }),
  },
  singleLineInput: {
    minHeight: 46,
    height: 46,
    paddingHorizontal: 12,
    fontFamily: theme.fonts.medium,
    fontSize: 14.5,
    color: theme.colors.ink,
  },

  // Selector de categoría
  selectBox: {
    height: 48,
    backgroundColor: theme.colors.surface,
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    paddingLeft: 6,
    ...outline({ width: 3 }),
  },
  selectBoxPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  selectLeftStripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 7,
  },

  // Fila 50/50 para Tiempo y Personas
  twoColsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  colHalf: {
    flex: 1,
  },
  iconInputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    height: 46,
    ...outline({ width: 3 }),
  },
  inlineUnitBadge: {
    width: 38,
    height: "100%",
    borderRightWidth: 3,
    borderRightColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineInputContainer: {
    flex: 1,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
    backgroundColor: "transparent",
  },
  inlineInputText: {
    minHeight: 40,
    height: 40,
    paddingHorizontal: 10,
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    color: theme.colors.ink,
  },

  // URL de imagen y vista previa
  urlInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    ...outline({ width: 3 }),
  },
  urlInputWithClear: {
    paddingRight: 36,
  },
  clearUrlBtn: {
    position: "absolute",
    right: 10,
  },
  helperText: {
    marginTop: 6,
    fontSize: 11.5,
    fontFamily: theme.fonts.regular,
    color: theme.colors.textMuted,
    fontStyle: "italic",
  },
  previewWrap: {
    marginTop: 10,
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
  },
  previewShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  previewBox: {
    height: 130,
    backgroundColor: theme.colors.surface,
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 3 }),
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  previewTag: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    ...outline({ width: 2 }),
  },
  previewTagText: {
    fontSize: 10,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    letterSpacing: 0.6,
  },

  // Banners de sección (Ingredientes / Preparación)
  bannerWrap: {
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
    marginTop: 4,
  },
  bannerShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  banner: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 3 }),
  },
  bannerTopShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  bannerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bannerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bannerTitle: {
    fontSize: 15,
    fontFamily: theme.fonts.extrabold,
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 1,
    textShadowColor: "#000000",
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0,
  },
  countBadge: {
    minWidth: 26,
    height: 24,
    paddingHorizontal: 6,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...outline({ width: 2 }),
  },
  countBadgeText: {
    fontSize: 12,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
  },
  rivet: {
    position: "absolute",
    width: 4,
    height: 4,
    backgroundColor: theme.colors.border,
  },
  rivetTL: {
    top: 4,
    left: 4,
  },
  rivetTR: {
    top: 4,
    right: 4,
  },
  rivetBL: {
    bottom: 4,
    left: 4,
  },
  rivetBR: {
    bottom: 4,
    right: 4,
  },

  // Listas dinámicas numeradas
  listSection: {
    gap: 10,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8,
  },
  itemInputWrap: {
    flex: 1,
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
  },
  numberedInputBox: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: theme.colors.surface,
    minHeight: 48,
    ...outline({ width: 3 }),
  },
  numberBadge: {
    width: 34,
    borderRightWidth: 3,
    borderRightColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  numberBadgeText: {
    fontSize: 13,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
  },
  multilineItemInput: {
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontFamily: theme.fonts.medium,
    fontSize: 14.5,
    color: theme.colors.ink,
  },
  deleteBtnWrap: {
    width: 44,
    position: "relative",
    paddingRight: 3,
    paddingBottom: 3,
  },
  deleteBtnShadow: {
    position: "absolute",
    left: 3,
    top: 3,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  deleteBtn: {
    flex: 1,
    minHeight: 48,
    backgroundColor: theme.colors.danger,
    alignItems: "center",
    justifyContent: "center",
    ...outline({ width: 3 }),
  },
  deleteBtnPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
  },

  // Botón "+ Añadir otro ingrediente / paso"
  addRowBtnWrap: {
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
    marginTop: 2,
  },
  addRowBtnShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  addRowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF3B0",
    paddingVertical: 11,
    paddingHorizontal: 14,
    gap: 8,
    ...outline({ width: 3 }),
  },
  addRowBtnStep: {
    backgroundColor: "#D1FAE5",
  },
  addRowBtnPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  addRowBtnText: {
    fontSize: 13.5,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },

  // Botón principal de guardar
  submitWrap: {
    marginTop: 8,
    position: "relative",
    paddingRight: 6,
    paddingBottom: 6,
  },
  submitShadow: {
    position: "absolute",
    left: 6,
    top: 6,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  submitShadowPressed: {
    left: 3,
    top: 3,
  },
  submitShadowDisabled: {
    left: 4,
    top: 4,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 3.5 }),
  },
  submitButtonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  submitButtonDisabled: {
    backgroundColor: "#E8E2D2",
  },
  submitTopHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  submitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitText: {
    fontFamily: theme.fonts.extrabold,
    fontSize: 16,
    color: theme.colors.ink,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  submitTextDisabled: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bold,
  },
});

export default AddFormRecipe;
