import { memo, useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import * as Animatable from "react-native-animatable";

import { outline, theme } from "../utils/theme";

import NeoDropdown from "./ui/NeoDropdown";

// Paleta neobrutalista por día (vibrante y con alto contraste estilo Mario)
const DAY_PALETTE = {
  lunes: { bg: theme.colors.primary, text: theme.colors.ink }, // amarillo bloque
  martes: { bg: theme.colors.secondary, text: "#FFFFFF" }, // violeta
  miercoles: { bg: theme.colors.success, text: theme.colors.ink }, // verde tubería
  jueves: { bg: theme.colors.accent, text: "#FFFFFF" }, // rojo Mario
  viernes: { bg: "#06B6D4", text: theme.colors.ink }, // cian
  sabado: { bg: "#F472B6", text: theme.colors.ink }, // rosa Peach
  domingo: { bg: "#FB923C", text: theme.colors.ink }, // naranja
};

const JS_DAY_TO_KEY = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
];

const WeekDayPicker = ({
  day,
  handleChange,
  recipesName,
  selectedRecipe,
  isLoading = false,
}) => {
  const capitalizedDay = day.charAt(0).toUpperCase() + day.slice(1);
  const palette = DAY_PALETTE[day] || {
    bg: theme.colors.surfaceAlt,
    text: theme.colors.ink,
  };
  const dayBackgroundColor = palette.bg;
  const isToday = JS_DAY_TO_KEY[new Date().getDay()] === day;

  const [pickerPressed, setPickerPressed] = useState(false);

  const handleValueChange = useCallback(
    (value) => handleChange(day, value),
    [day, handleChange],
  );

  return (
    <Animatable.View
      animation="fadeInUp"
      duration={450}
      useNativeDriver
      style={styles.rowContainer}
    >
      {/* Bloque de Día estilo Super Mario con 4 remaches en las esquinas */}
      <View style={styles.dayWrap}>
        <View style={styles.dayShadow} />
        <View
          style={[
            styles.dayContainer,
            { backgroundColor: dayBackgroundColor },
            isToday && styles.dayContainerToday,
          ]}
        >
          <View style={[styles.rivet, styles.rivetTL]} />
          <View style={[styles.rivet, styles.rivetTR]} />
          <View style={[styles.rivet, styles.rivetBL]} />
          <View style={[styles.rivet, styles.rivetBR]} />
          <Text
            style={[
              styles.dayText,
              { color: palette.text },
              palette.text === "#FFFFFF" && styles.dayTextLightShadow,
            ]}
          >
            {capitalizedDay}
          </Text>
          {isToday ? (
            <View style={styles.todayBadge}>
              <Text style={styles.todayBadgeText}>★ HOY</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Selector de receta limpio con sombra dura */}
      <View style={styles.pickerContainer}>
        <View style={styles.pickerWrap}>
          <View
            style={[
              styles.pickerShadow,
              pickerPressed && styles.pickerShadowPressed,
            ]}
          />
          <View
            style={[styles.pickerBox, pickerPressed && styles.pickerBoxPressed]}
          >
            <View
              style={[
                styles.pickerLeftStripe,
                { backgroundColor: dayBackgroundColor },
              ]}
            />
            {isLoading ? (
              <View style={styles.loadingShell}>
                <View
                  style={[
                    styles.loadingAccent,
                    { backgroundColor: dayBackgroundColor },
                  ]}
                />
                <View style={styles.loadingContent}>
                  <View style={styles.loadingBarPrimary} />
                  <View style={styles.loadingBarSecondary} />
                </View>
              </View>
            ) : (
              <NeoDropdown
                value={selectedRecipe}
                items={recipesName}
                placeholder="Selecciona una receta..."
                modalTitle={`Receta del ${capitalizedDay}`}
                onValueChange={handleValueChange}
                accentColor={dayBackgroundColor}
                searchable
                searchPlaceholder="Buscar comida..."
                onPressIn={() => setPickerPressed(true)}
                onPressOut={() => setPickerPressed(false)}
              />
            )}
          </View>
        </View>
      </View>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 60,
    marginVertical: 6.5,
  },
  dayWrap: {
    width: 102,
    height: "100%",
    marginRight: 10,
    paddingRight: 4,
    paddingBottom: 4,
    position: "relative",
  },
  dayShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  dayContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 0,
    ...outline({ width: 3 }),
    position: "relative",
  },
  dayContainerToday: {
    borderWidth: 3.5,
  },
  rivet: {
    position: "absolute",
    width: 3.5,
    height: 3.5,
    borderRadius: 1,
    backgroundColor: theme.colors.border,
    opacity: 0.75,
  },
  rivetTL: {
    top: 3,
    left: 3,
  },
  rivetTR: {
    top: 3,
    right: 3,
  },
  rivetBL: {
    bottom: 3,
    left: 3,
  },
  rivetBR: {
    bottom: 3,
    right: 3,
  },
  dayText: {
    fontSize: 12,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dayTextLightShadow: {
    textShadowColor: "#000000",
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0,
  },
  todayBadge: {
    position: "absolute",
    top: -7,
    right: -6,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 4,
    paddingVertical: 1,
    ...outline({ width: 2 }),
    zIndex: 5,
  },
  todayBadgeText: {
    fontSize: 8,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
    letterSpacing: 0.5,
  },
  pickerContainer: {
    flex: 1,
    height: "100%",
    justifyContent: "flex-start",
  },
  pickerWrap: {
    position: "relative",
    width: "100%",
    height: "100%",
    paddingRight: 4,
    paddingBottom: 4,
  },
  pickerShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
    pointerEvents: "none",
    zIndex: 0,
  },
  pickerBox: {
    width: "100%",
    height: "100%",
    backgroundColor: theme.colors.surface,
    borderRadius: 0,
    ...outline({ width: 3 }),
    justifyContent: "center",
    zIndex: 1,
    position: "relative",
    overflow: "hidden",
  },
  pickerLeftStripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  loadingShell: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    opacity: 0.7,
  },
  loadingAccent: {
    width: 10,
    height: 10,
    marginRight: 10,
    ...outline({ width: 2 }),
  },
  loadingContent: {
    flex: 1,
    gap: 4,
  },
  loadingBarPrimary: {
    width: "58%",
    height: 8,
    backgroundColor: theme.colors.border,
    opacity: 0.12,
  },
  loadingBarSecondary: {
    width: "34%",
    height: 6,
    backgroundColor: theme.colors.border,
    opacity: 0.08,
  },
  pickerBoxPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  pickerShadowPressed: {
    left: 3,
    top: 3,
  },
});

export default memo(WeekDayPicker);
