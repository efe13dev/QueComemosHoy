import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

import {
  actualizarRecetaDelDia,
  getRecipes,
  obtenerMenuSemanalSinInicializar,
} from "../data/api";
import { useResponsive } from "../hooks/useResponsive";
import { hardShadow, outline, theme } from "../utils/theme";

import CustomModal from "./CustomModal";
import NeoTitle from "./ui/NeoTitle";
import WeekDayPicker from "./WeekDayPicker";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const DAYS_OF_WEEK = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

const POT_FLAVORS = [
  {
    pot: "#FF4D4D",
    potAccent: "#FF8585",
    broth: "#FFB703",
    bubbles: ["#FFE8A3", "#FFFBEB"],
    badge: "#22C55E",
  },
  {
    pot: "#8B5CF6",
    potAccent: "#C4B5FD",
    broth: "#22C55E",
    bubbles: ["#BBF7D0", "#F0FDF4"],
    badge: "#FFB703",
  },
  {
    pot: "#06B6D4",
    potAccent: "#67E8F9",
    broth: "#FB923C",
    bubbles: ["#FED7AA", "#FFF7ED"],
    badge: "#F472B6",
  },
  {
    pot: "#FFB703",
    potAccent: "#FDE047",
    broth: "#EF4444",
    bubbles: ["#FECACA", "#FEF2F2"],
    badge: "#8B5CF6",
  },
];

const SteamingPot = ({ size = 160, flavorIndex = 0, rotation = -4, style }) => {
  const palette = POT_FLAVORS[flavorIndex % POT_FLAVORS.length];

  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" style={style}>
      <G transform={`rotate(${rotation} 80 86)`}>
        {/* Sombra dura neobrutalista */}
        <G transform="translate(5 5)" opacity="0.22">
          <Rect x="16" y="76" width="128" height="14" rx="5" fill="#000000" />
          <Path
            d="M30 70 L130 70 L122 126 Q120 138 106 138 L54 138 Q40 138 38 126 Z"
            fill="#000000"
          />
          <Path d="M34 58 Q80 40 126 58 Z" fill="#000000" />
        </G>

        {/* Vapor */}
        <Path
          d="M54 36 Q48 26 55 18 Q62 10 55 4"
          fill="none"
          stroke="#111111"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <Path
          d="M80 32 Q74 22 81 13 Q88 5 81 -1"
          fill="none"
          stroke="#111111"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <Path
          d="M106 36 Q100 26 107 18 Q114 10 107 4"
          fill="none"
          stroke="#111111"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Asas laterales */}
        <Rect
          x="14"
          y="76"
          width="22"
          height="14"
          rx="5"
          fill="#111111"
          stroke="#000000"
          strokeWidth="3.5"
        />
        <Rect
          x="124"
          y="76"
          width="22"
          height="14"
          rx="5"
          fill="#111111"
          stroke="#000000"
          strokeWidth="3.5"
        />

        {/* Caldo burbujeante asomando */}
        <Ellipse
          cx="80"
          cy="68"
          rx="48"
          ry="11"
          fill={palette.broth}
          stroke="#000000"
          strokeWidth="4"
        />
        <Circle
          cx="58"
          cy="64"
          r="6"
          fill={palette.bubbles[0]}
          stroke="#000000"
          strokeWidth="2.5"
        />
        <Circle
          cx="98"
          cy="63"
          r="5"
          fill={palette.bubbles[1]}
          stroke="#000000"
          strokeWidth="2.5"
        />
        <Circle
          cx="78"
          cy="61"
          r="7"
          fill={palette.bubbles[0]}
          stroke="#000000"
          strokeWidth="2.5"
        />

        {/* Tapa ligeramente levantada */}
        <G transform="rotate(-7 80 54)">
          <Path
            d="M32 56 Q80 34 128 56 Z"
            fill={palette.potAccent}
            stroke="#000000"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <Circle
            cx="80"
            cy="39"
            r="8"
            fill={palette.badge}
            stroke="#000000"
            strokeWidth="3.5"
          />
        </G>

        {/* Cuerpo de la olla */}
        <Path
          d="M30 70 L130 70 L122 126 Q120 138 106 138 L54 138 Q40 138 38 126 Z"
          fill={palette.pot}
          stroke="#000000"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Brillo frontal neobrutalista */}
        <Path
          d="M44 82 L49 122"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Rect
          x="64"
          y="94"
          width="32"
          height="18"
          rx="4"
          fill="#FFFBEB"
          stroke="#000000"
          strokeWidth="3"
        />
        <Circle cx="73" cy="103" r="2.5" fill="#111111" />
        <Circle cx="87" cy="103" r="2.5" fill="#111111" />
        <Path
          d="M75 107 Q80 111 85 107"
          fill="none"
          stroke="#111111"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
};

const PlateCutleryBadge = ({
  size = 160,
  rotation = 10,
  style,
  overlayOpacity,
  overlayColor = theme.colors.primary,
}) => (
  <Svg width={size} height={size} viewBox="0 0 160 160" style={style}>
    <G transform={`rotate(${rotation} 80 80)`}>
      {/* Sombra dura del plato */}
      <Circle cx="86" cy="86" r="54" fill="#000000" opacity="0.22" />

      {/* Borde exterior del plato */}
      <Circle
        cx="80"
        cy="80"
        r="54"
        fill="#FFB703"
        stroke="#000000"
        strokeWidth="5"
      />
      {/* Interior del plato */}
      <Circle
        cx="80"
        cy="80"
        r="39"
        fill="#FFFBEB"
        stroke="#000000"
        strokeWidth="3.5"
      />

      {/* Tenedor cruzado (diagonal /) */}
      <G transform="rotate(-35 80 80)">
        <Rect
          x="75"
          y="58"
          width="10"
          height="58"
          rx="4"
          fill="#8B5CF6"
          stroke="#000000"
          strokeWidth="3.5"
        />
        <Path
          d="M68 36 L68 54 Q68 62 80 62 Q92 62 92 54 L92 36 Z"
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <Path
          d="M74 36 L74 49 M80 36 L80 49 M86 36 L86 49"
          stroke="#000000"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </G>

      {/* Cuchara / Cuchillo cruzado (diagonal \) */}
      <G transform="rotate(35 80 80)">
        <Rect
          x="75"
          y="58"
          width="10"
          height="58"
          rx="4"
          fill="#22C55E"
          stroke="#000000"
          strokeWidth="3.5"
        />
        <Ellipse
          cx="80"
          cy="46"
          rx="12"
          ry="16"
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth="3.5"
        />
      </G>

      {/* Destellos neobrutalistas */}
      <Circle
        cx="38"
        cy="44"
        r="6"
        fill="#FF4D4D"
        stroke="#000000"
        strokeWidth="3"
      />
      <Circle
        cx="122"
        cy="114"
        r="5"
        fill="#06B6D4"
        stroke="#000000"
        strokeWidth="3"
      />

      {overlayOpacity ? (
        <AnimatedCircle
          cx="80"
          cy="80"
          r="54"
          fill={overlayColor}
          opacity={overlayOpacity}
          pointerEvents="none"
        />
      ) : null}
    </G>
  </Svg>
);

export function GenerateMenu() {
  const { isNarrow } = useResponsive();
  const [recipesName, setRecipesName] = useState([]);
  const [weekMenu, setweekMenu] = useState({});
  const [draftMenu, setDraftMenu] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [saveSuccessModalVisible, setSaveSuccessModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [resetPressed, setResetPressed] = useState(false);
  const [savePressed, setSavePressed] = useState(false);
  const [potFlavor, setPotFlavor] = useState(0);
  const starOverlayOpacity = useRef(new Animated.Value(0)).current;

  const { width: screenW } = Dimensions.get("window");
  const decorations = useMemo(() => {
    // Anclado y visible; lo subimos y desplazamos a la izquierda
    const size = Math.min(screenW * 0.18, 180);

    return [
      {
        key: "dec1",
        size,
        rotate: -4,
        left: -10,
        top: -15,
        opacity: 1,
      },
    ];
  }, [screenW]);

  // Constantes de animación (ajustables en un solo lugar)
  const STAR_DURATION = 720; // ms

  // Animación tipo spark badge: golpe, twist y rebote corto
  const starPunchAnimation = useMemo(
    () => ({
      0: {
        transform: [{ rotate: "0deg" }, { scale: 1 }, { translateY: 0 }],
      },
      0.12: {
        transform: [{ rotate: "-10deg" }, { scale: 0.9 }, { translateY: 4 }],
      },
      0.28: {
        transform: [{ rotate: "14deg" }, { scale: 1.14 }, { translateY: -6 }],
      },
      0.48: {
        transform: [{ rotate: "-8deg" }, { scale: 0.98 }, { translateY: 1 }],
      },
      0.68: {
        transform: [{ rotate: "6deg" }, { scale: 1.06 }, { translateY: -2 }],
      },
      1: {
        transform: [{ rotate: "0deg" }, { scale: 1 }, { translateY: 0 }],
      },
    }),
    [],
  );

  // Vibración de hervor al pulsar la olla
  const potBoilAnimation = useMemo(
    () => ({
      0: { transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] },
      0.2: {
        transform: [{ translateX: -3 }, { translateY: -3 }, { scale: 1.06 }],
      },
      0.4: {
        transform: [{ translateX: 3 }, { translateY: 0 }, { scale: 1.04 }],
      },
      0.6: {
        transform: [{ translateX: -2 }, { translateY: -2 }, { scale: 1.03 }],
      },
      0.8: {
        transform: [{ translateX: 2 }, { translateY: 0 }, { scale: 1.01 }],
      },
      1: { transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] },
    }),
    [],
  );

  const handlePotPress = useCallback(() => {
    setPotFlavor((prev) => (prev + 1) % POT_FLAVORS.length);
    plantRef.current?.animate?.(potBoilAnimation, 450);
  }, [potBoilAnimation]);

  const handleStarPress = useCallback(() => {
    // Lanzamos la animación de golpe + twist
    const res = starRef.current?.animate?.(
      starPunchAnimation,
      STAR_DURATION,
      "ease-out-back",
    );

    // Doble destello rápido acorde al nuevo badge
    starOverlayOpacity.setValue(0);
    Animated.sequence([
      Animated.delay(40),
      Animated.timing(starOverlayOpacity, {
        toValue: 0.95,
        duration: 70,
        useNativeDriver: false,
      }),
      Animated.timing(starOverlayOpacity, {
        toValue: 0.18,
        duration: 90,
        useNativeDriver: false,
      }),
      Animated.timing(starOverlayOpacity, {
        toValue: 0.85,
        duration: 60,
        useNativeDriver: false,
      }),
      Animated.timing(starOverlayOpacity, {
        toValue: 0,
        duration: 130,
        useNativeDriver: false,
      }),
    ]).start();

    // Aseguramos opacidad en 0 al terminar
    if (res && typeof res.then === "function") {
      res.then(() => starOverlayOpacity.setValue(0));
    } else {
      setTimeout(() => starOverlayOpacity.setValue(0), STAR_DURATION);
    }
  }, [starOverlayOpacity, starPunchAnimation]);

  // No necesitamos timers; overlay usa Animated

  const starDecoration = useMemo(() => {
    const size = Math.min(screenW * 0.2, 160);

    return {
      size,
      rotate: 15,
      right: -10,
      top: -15,
      stroke: "#000000",
      strokeWidth: 6,
    };
  }, [screenW]);

  // Refs para animar las decoraciones al pulsar
  const plantRef = useRef(null);
  const starRef = useRef(null);

  const handleError = useCallback((error, message) => {
    // eslint-disable-next-line no-console
    console.error(error);
    setErrorMessage(message);
    setErrorModalVisible(true);
  }, []);

  const getListRecipesName = useCallback(async () => {
    try {
      const data = await getRecipes("name");
      const recipeList = data
        .map((item) => ({
          label: item.name.trim(),
          value: item.name.trim(),
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

      setRecipesName(recipeList);
    } catch (error) {
      handleError(error, "No se pudieron cargar las recetas");
    }
  }, [handleError]);

  const loadMenuFromSupabase = useCallback(async () => {
    try {
      // Usamos la nueva función que solo obtiene datos sin inicializar
      const { data: menu, error } = await obtenerMenuSemanalSinInicializar();

      if (error) throw error;

      const menuObject = {};

      for (const item of menu) {
        const newValue = item.menu_data?.trim() || "";

        if (menuObject[item.id] !== newValue) {
          menuObject[item.id] = newValue;
        }
      }

      setweekMenu(menuObject);
      setDraftMenu({ ...menuObject });
      setSaveSuccessModalVisible(false);
    } catch (error) {
      handleError(error, "No se pudo cargar el menú");
    } finally {
      setIsLoading(false);
    }
  }, [handleError]); // Añadir handleError como dependencia

  useEffect(() => {
    if (isLoading) {
      getListRecipesName();
      loadMenuFromSupabase();
    }
  }, [isLoading, getListRecipesName, loadMenuFromSupabase]);

  const handleDraftChange = useCallback((day, value) => {
    setDraftMenu((prev) => ({
      ...prev,
      [day]: value,
    }));
    setSaveSuccessModalVisible(false);
  }, []);

  const hasPendingChanges = useMemo(() => {
    for (const day of DAYS_OF_WEEK) {
      const draftValue = draftMenu[day] ?? "";
      const savedValue = weekMenu[day] ?? "";

      if (draftValue !== savedValue) {
        return true;
      }
    }

    return false;
  }, [draftMenu, weekMenu]);

  const handleSaveMenu = useCallback(async () => {
    if (!hasPendingChanges || isSaving) return;

    try {
      setIsSaving(true);

      const changedDays = DAYS_OF_WEEK.filter(
        (day) => (draftMenu[day] ?? "") !== (weekMenu[day] ?? ""),
      ).map((day) => ({
        id: day,
        menu_data: draftMenu[day] || "",
      }));

      const { error } = await actualizarRecetaDelDia(changedDays);

      if (error) {
        throw error;
      }

      setweekMenu({ ...draftMenu });
      setSaveSuccessModalVisible(true);
    } catch (error) {
      handleError(error, "No se pudo guardar el menú");
    } finally {
      setIsSaving(false);
      setSavePressed(false);
    }
  }, [draftMenu, weekMenu, hasPendingChanges, isSaving, handleError]);

  const resetMenu = useCallback(async () => {
    try {
      setIsResetting(true);

      const emptyDays = DAYS_OF_WEEK.map((dia) => ({
        id: dia,
        menu_data: " ",
      }));
      const { error } = await actualizarRecetaDelDia(emptyDays);

      if (error) {
        console.error("Error al resetear menú:", error);
        throw error;
      }

      const updatedWeekMenu = {};

      for (const dia of DAYS_OF_WEEK) {
        updatedWeekMenu[dia] = "";
      }

      setweekMenu(updatedWeekMenu);
      setDraftMenu({ ...updatedWeekMenu });
      setResetModalVisible(false);
      setTimeout(() => {
        setSuccessModalVisible(true);
      }, 300);
    } catch (error) {
      handleError(error, "No se pudo reiniciar el menú");
    } finally {
      setIsResetting(false);
    }
  }, [handleError]);

  const confirmResetMenu = useCallback(() => {
    // Mostramos el modal de confirmación en lugar del Alert
    setResetModalVisible(true);
  }, []); // Ya no depende de resetMenu porque no lo llama directamente

  const handleConfirmReset = useCallback(() => {
    resetMenu();
  }, [resetMenu]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Usamos la función sin inicializar para el refresco también
    Promise.all([getListRecipesName(), loadMenuFromSupabase()]).finally(() => {
      setRefreshing(false);
    });
  }, [getListRecipesName, loadMenuFromSupabase]); // Depende de las funciones que llama

  return (
    <ScrollView
      contentContainerStyle={styles.scrollViewContent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.colors.primary]}
          tintColor={theme.colors.primary}
        />
      }
    >
      <View style={styles.container}>
        <NeoTitle
          text="Menú Semanal"
          fontSize={theme.fontSize.xl}
          shadowColor={theme.colors.primary}
          animated
          marginBottom={theme.spacing.md}
        />
        {/* Decoraciones SVG: visibles por debajo (no capturan toques) */}
        <View pointerEvents="none" style={[styles.decorationsWrap]}>
          {decorations.map((d) => {
            return (
              <Animatable.View
                key={d.key}
                ref={(el) => {
                  if (d.key === "dec1") {
                    plantRef.current = el;
                  }
                }}
                style={{
                  position: "absolute",
                  left: d.left ?? 0,
                  top: d.top ?? 0,
                }}
              >
                <SteamingPot
                  size={d.size}
                  flavorIndex={potFlavor}
                  rotation={d.rotate}
                />
              </Animatable.View>
            );
          })}
          <Animatable.View
            ref={starRef}
            style={{
              position: "absolute",
              right: starDecoration.right,
              top: starDecoration.top,
            }}
          >
            <PlateCutleryBadge
              size={starDecoration.size}
              rotation={starDecoration.rotate}
              overlayOpacity={starOverlayOpacity}
              overlayColor={theme.colors.primary}
            />
          </Animatable.View>
        </View>
        {/* Capa de hitboxes invisible por encima para disparar animaciones */}
        <View pointerEvents="box-none" style={styles.decorationsHitboxWrap}>
          {decorations.map((d) => {
            if (d.key === "dec1") {
              return (
                <Pressable
                  key={`hit_${d.key}`}
                  activeOpacity={1}
                  onPress={handlePotPress}
                  style={{
                    position: "absolute",
                    left: d.left ?? 0,
                    top: d.top ?? 0,
                    width: d.size,
                    height: d.size,
                  }}
                />
              );
            }

            return null;
          })}
          <Pressable
            activeOpacity={1}
            onPress={handleStarPress}
            style={{
              position: "absolute",
              right: starDecoration.right,
              top: starDecoration.top,
              width: starDecoration.size,
              height: starDecoration.size,
            }}
          />
        </View>
        <Animatable.View
          animation="fadeInUp"
          delay={80}
          duration={500}
          useNativeDriver
          style={[
            styles.menuContainer,
            {
              position: "relative",
            },
          ]}
        >
          <View style={styles.menuHeaderBar}>
            <View style={styles.headerRivetRow}>
              <View style={styles.panelRivet} />
              <View style={styles.panelRivet} />
            </View>
          </View>
          <View style={{ zIndex: 1 }}>
            {DAYS_OF_WEEK.map((day) => (
              <WeekDayPicker
                key={day}
                day={day}
                handleChange={handleDraftChange}
                recipesName={recipesName}
                selectedRecipe={draftMenu[day]}
                isLoading={isLoading}
              />
            ))}
          </View>
          <View style={styles.bottomRivetRow}>
            <View style={styles.panelRivet} />
            <View style={styles.panelRivet} />
          </View>
        </Animatable.View>

        <View style={styles.actionsRow}>
          <View style={styles.saveWrap}>
            <View
              style={[
                styles.saveShadow,
                (savePressed || isSaving) && styles.saveShadowPressed,
                (!hasPendingChanges || isSaving) && styles.saveShadowDisabled,
              ]}
            />
            <Pressable
              style={[
                styles.saveButton,
                (savePressed || isSaving) && styles.saveButtonPressed,
                (!hasPendingChanges || isSaving) && styles.saveButtonDisabled,
              ]}
              onPress={handleSaveMenu}
              onPressIn={() => setSavePressed(true)}
              onPressOut={() => setSavePressed(false)}
              disabled={!hasPendingChanges || isSaving}
              activeOpacity={0.9}
            >
              <View style={styles.buttonTopHighlight} />
              <View style={styles.saveButtonContent}>
                <MaterialCommunityIcons
                  name={isSaving ? "progress-clock" : "content-save"}
                  size={20}
                  color={
                    !hasPendingChanges || isSaving
                      ? theme.colors.textMuted
                      : theme.colors.ink
                  }
                  style={styles.saveButtonIcon}
                />
                <Text
                  style={[
                    styles.saveButtonText,
                    (!hasPendingChanges || isSaving) &&
                      styles.saveButtonTextDisabled,
                    hasPendingChanges &&
                      !isSaving &&
                      styles.saveButtonTextHighlight,
                  ]}
                >
                  {isSaving ? "Guardando..." : "Guardar Menú"}
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={[styles.trashWrap, isNarrow && styles.trashWrapNarrow]}>
            <View
              style={[
                styles.trashShadow,
                resetPressed && styles.trashShadowPressed,
                isResetting && styles.trashShadowDisabled,
              ]}
            />
            <Pressable
              style={[
                styles.trashButton,
                isNarrow && styles.trashButtonNarrow,
                resetPressed && styles.trashButtonPressed,
                isResetting && styles.trashButtonDisabled,
              ]}
              onPress={confirmResetMenu}
              onPressIn={() => setResetPressed(true)}
              onPressOut={() => setResetPressed(false)}
              disabled={isResetting}
              activeOpacity={0.85}
            >
              <View style={styles.buttonTopHighlight} />
              <MaterialCommunityIcons
                name={isResetting ? "progress-clock" : "trash-can-outline"}
                size={isNarrow ? 26 : 30}
                color={isResetting ? theme.colors.textMuted : "#FFFFFF"}
                style={styles.trashIcon}
              />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Modal de confirmación para resetear el menú */}
      <CustomModal
        visible={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
        title="Confirmación"
        message="¿Estás seguro de que deseas eliminar el menú semanal?"
        icon="alert-circle"
        iconColor="#c63636"
        buttons={[
          {
            text: "Cancelar",
            onPress: () => setResetModalVisible(false),
            style: "cancel",
            disabled: isResetting,
          },
          {
            text: "Eliminar",
            loadingText: "Eliminando...",
            loading: isResetting,
            onPress: () => {
              handleConfirmReset();
            },
          },
        ]}
      />

      {/* Modal de éxito después de resetear el menú */}
      <CustomModal
        visible={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
        title="Menú Eliminado"
        message="El menú semanal ha sido reiniciado exitosamente."
        icon="checkmark-circle"
        iconColor={theme.colors.primary}
      />

      <CustomModal
        visible={saveSuccessModalVisible}
        onClose={() => setSaveSuccessModalVisible(false)}
        title="Menú Guardado"
        message="Los cambios se han guardado exitosamente."
        icon="checkmark-circle"
        iconColor={theme.colors.success}
      />

      {/* Modal de error */}
      <CustomModal
        visible={errorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title="Error"
        message={errorMessage}
        icon="alert-circle"
        iconColor={theme.colors.danger}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollViewContent: {
    flexGrow: 1,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
  },
  container: {
    flex: 1,
    position: "relative",
  },
  menuHeaderBar: {
    height: 14,
    backgroundColor: theme.colors.primary,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
    marginHorizontal: -theme.spacing.md,
    marginTop: -theme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  headerRivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomRivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    marginBottom: -4,
  },
  panelRivet: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: theme.colors.border,
  },
  menuContainer: {
    width: "100%",
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 0,
    padding: theme.spacing.md,
    ...outline({ width: 3.5 }),
    ...hardShadow({ x: 5, y: 5, elevation: 8 }),
    zIndex: 1,
  },
  decorationsWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 0,
  },
  decorationsHitboxWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 5,
    backgroundColor: "transparent",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  saveWrap: {
    flex: 1,
    position: "relative",
  },
  saveShadow: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
    transform: [{ translateX: 6 }, { translateY: 6 }],
    zIndex: 0,
  },
  saveShadowPressed: {
    transform: [{ translateX: 3 }, { translateY: 3 }],
  },
  saveShadowDisabled: {
    opacity: 1,
    transform: [{ translateX: 4 }, { translateY: 4 }],
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 0,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
    zIndex: 1,
    position: "relative",
    overflow: "hidden",
  },
  saveButtonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  saveButtonDisabled: {
    backgroundColor: "#E8E2D2",
    ...outline({ width: 3, color: theme.colors.border }),
  },
  buttonTopHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  saveButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonIcon: {
    marginRight: 8,
  },
  saveButtonText: {
    fontSize: theme.fontSize.base,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  saveButtonTextDisabled: {
    fontSize: theme.fontSize.base,
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bold,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  saveButtonTextHighlight: {
    fontSize: theme.fontSize.base,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  trashWrap: {
    height: 52,
    position: "relative",
  },
  trashShadow: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
    transform: [{ translateX: 6 }, { translateY: 6 }],
    zIndex: 0,
  },
  trashShadowPressed: {
    transform: [{ translateX: 3 }, { translateY: 3 }],
  },
  trashShadowDisabled: {
    opacity: 0.35,
    transform: [{ translateX: 4 }, { translateY: 4 }],
  },
  trashButton: {
    width: 60,
    height: 52,
    backgroundColor: theme.colors.danger,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 0,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
    zIndex: 1,
    position: "relative",
    overflow: "hidden",
  },
  trashButtonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
    ...hardShadow({ x: 2, y: 2, elevation: 4 }),
  },
  trashButtonDisabled: {
    backgroundColor: theme.colors.border,
    ...outline({ width: 3, color: theme.colors.border }),
  },
  trashIcon: {
    textAlign: "center",
    color: "#FFFFFF",
  },
});
