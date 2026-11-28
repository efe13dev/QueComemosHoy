import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { hardShadow, outline, theme } from "../../utils/theme";

import NeoTitle from "./NeoTitle";

// Normaliza texto quitando tildes para búsquedas insensibles a acentos
function normalizeText(text = "") {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Utilidades simples para convertir hex -> rgba

function hexToRgb(hex) {
  let h = hex.replace("#", "");

  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const bigint = parseInt(h, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return { r, g, b };
}

// Mezcla un color con blanco para obtener un tinte opaco y suave
function tintWithWhite(hex, t = 0.92) {
  const { r, g, b } = hexToRgb(hex);
  const mix = (c) => Math.round(c + (255 - c) * t);

  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

const { width, height } = Dimensions.get("window");

export default function NeoDropdown({
  value,
  items = [],
  placeholder = "Selecciona...",
  onValueChange,
  accentColor,
  onPressIn,
  onPressOut,
  modalTitle = "Selecciona receta",
  searchable = false,
  searchPlaceholder = "Buscar receta...",
}) {
  const [open, setOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const panelTranslateY = useRef(new Animated.Value(28)).current;
  const panelScale = useRef(new Animated.Value(0.92)).current;
  const blockOpenUntilRef = useRef(0);

  const selected = useMemo(
    () => items.find((i) => i.value === value),
    [items, value],
  );
  const label = selected?.label || placeholder;

  const filteredItems = useMemo(() => {
    if (!searchable || !searchQuery.trim()) {
      return items;
    }

    const query = normalizeText(searchQuery);

    return items.filter((item) => normalizeText(item.label).includes(query));
  }, [items, searchQuery, searchable]);

  const accent = accentColor || theme.colors.primary;
  const panelBg = tintWithWhite(accent, 0.9);
  const selectedBg = tintWithWhite(accent, 0.65);

  const dismissNativeFocus = useCallback(() => {
    TextInput.State.currentlyFocusedInput?.()?.blur?.();
    Keyboard.dismiss();
  }, []);

  const animateOpen = useCallback(() => {
    if (Date.now() < blockOpenUntilRef.current) {
      return;
    }

    dismissNativeFocus();
    setSearchQuery("");
    setOpen(true);
    setIsVisible(true);
    backdropOpacity.setValue(0);
    panelTranslateY.setValue(28);
    panelScale.setValue(0.92);

    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(panelScale, {
        toValue: 1,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(panelTranslateY, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      dismissNativeFocus();
    });
  }, [backdropOpacity, dismissNativeFocus, panelScale, panelTranslateY]);

  const animateClose = useCallback(() => {
    blockOpenUntilRef.current = Date.now() + 300;
    dismissNativeFocus();

    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.timing(panelScale, {
        toValue: 0.96,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.timing(panelTranslateY, {
        toValue: 18,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setOpen(false);
        setIsVisible(false);
        dismissNativeFocus();
      }
    });
  }, [backdropOpacity, dismissNativeFocus, panelScale, panelTranslateY]);

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.box, pressed && styles.boxPressed]}
        onPress={animateOpen}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        android_ripple={{ color: theme.colors.textDark, borderless: false }}
        focusable={false}
        accessibilityRole="button"
        accessibilityLabel="Abrir selector"
      >
        <Text
          style={[styles.boxText, !selected && styles.placeholderText]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {label}
        </Text>
        <Ionicons name="chevron-down" size={18} color={theme.colors.ink} />
      </Pressable>

      <Modal
        animationType="none"
        transparent
        visible={open}
        onRequestClose={animateClose}
        onDismiss={dismissNativeFocus}
      >
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Animated.View
            style={[
              styles.panelWrap,
              {
                opacity: isVisible ? 1 : 0,
                transform: [
                  { translateY: panelTranslateY },
                  { scale: panelScale },
                ],
              },
            ]}
          >
            <View style={styles.panelShadow} />
            <View style={[styles.panel, { backgroundColor: panelBg }]}>
              <View style={[styles.headerBar, { backgroundColor: accent }]}>
                <View style={styles.rivetRow}>
                  <View style={styles.rivet} />
                  <View style={styles.rivet} />
                </View>
              </View>

              <NeoTitle
                text={modalTitle}
                fontSize={19}
                marginBottom={theme.spacing.sm}
              />

              {searchable ? (
                <View style={styles.searchOuterWrap}>
                  <View style={styles.searchShadow} />
                  <View style={styles.searchContainer}>
                    <View
                      style={[
                        styles.searchBadgeIcon,
                        { backgroundColor: accent },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="magnify"
                        size={20}
                        color={
                          accent === theme.colors.secondary ||
                          accent === theme.colors.accent
                            ? "#FFFFFF"
                            : theme.colors.ink
                        }
                      />
                    </View>
                    <TextInput
                      placeholder={searchPlaceholder}
                      placeholderTextColor={theme.colors.textMuted}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      style={styles.searchInput}
                      autoCorrect={false}
                      returnKeyType="search"
                    />
                    {searchQuery !== "" ? (
                      <Pressable
                        style={styles.clearButton}
                        onPress={() => setSearchQuery("")}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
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
              ) : null}

              <ScrollView
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {filteredItems.length === 0 ? (
                  <View style={styles.emptyWrap}>
                    <Text style={styles.emptyText}>
                      No se encontraron comidas con "{searchQuery.trim()}"
                    </Text>
                  </View>
                ) : null}
                {filteredItems.map((item, idx) => {
                  const isSelected = item.value === value;

                  return (
                    <View key={`${item.value}-${idx}`} style={styles.itemWrap}>
                      <View
                        style={[
                          styles.itemShadow,
                          isSelected && {
                            backgroundColor: theme.colors.border,
                          },
                        ]}
                      />
                      <Pressable
                        style={({ pressed }) => [
                          styles.item,
                          isSelected && [
                            styles.itemSelected,
                            { backgroundColor: selectedBg },
                          ],
                          pressed && styles.itemPressed,
                        ]}
                        onPress={() => {
                          onValueChange?.(item.value);
                          animateClose();
                        }}
                        focusable={false}
                      >
                        <View
                          style={[
                            styles.itemStripe,
                            { backgroundColor: accent },
                          ]}
                        />
                        <Text
                          style={[
                            styles.itemText,
                            isSelected && styles.itemTextSelected,
                          ]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {item.label}
                        </Text>
                        {isSelected ? (
                          <View
                            style={[
                              styles.selectedBadge,
                              { backgroundColor: accent },
                            ]}
                          >
                            <Text style={styles.selectedBadgeText}>★</Text>
                          </View>
                        ) : null}
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>

              <View style={styles.closeBtnWrap}>
                <View style={styles.closeBtnShadow} />
                <Pressable
                  style={({ pressed }) => [
                    styles.closeBtn,
                    pressed && styles.closeBtnPressed,
                  ]}
                  onPress={animateClose}
                  focusable={false}
                >
                  <View style={styles.closeBtnHighlight} />
                  <Text style={styles.closeBtnText}>Cerrar</Text>
                </Pressable>
              </View>

              <View style={styles.bottomRivetRow}>
                <View style={styles.rivet} />
                <View style={styles.rivet} />
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // Caja visible en el input (usa el contenedor del WeekDayPicker)
  box: {
    height: "100%",
    width: "100%",
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "transparent",
  },
  boxPressed: {
    opacity: 0.9,
  },
  boxText: {
    flex: 1,
    color: theme.colors.ink,
    fontSize: 15,
    fontFamily: theme.fonts.medium,
    marginRight: 8,
  },
  placeholderText: {
    color: theme.colors.textMuted,
    fontStyle: "italic",
  },

  // Modal / Panel estilo bloque Super Mario
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing.lg,
  },
  panelWrap: {
    width: Math.min(width * 0.9, 480),
    maxHeight: height * 0.74,
    paddingRight: 6,
    paddingBottom: 6,
    position: "relative",
  },
  panelShadow: {
    position: "absolute",
    left: 6,
    top: 6,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  panel: {
    width: "100%",
    maxHeight: "100%",
    borderRadius: 0,
    padding: theme.spacing.md,
    ...outline({ width: 3.5 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
  },
  headerBar: {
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
  rivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomRivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: -4,
  },
  rivet: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: theme.colors.border,
  },
  searchOuterWrap: {
    marginBottom: theme.spacing.sm,
    paddingRight: 3,
    paddingBottom: 3,
    position: "relative",
  },
  searchShadow: {
    position: "absolute",
    left: 3,
    top: 3,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    height: 44,
    position: "relative",
    ...outline({ width: 2.5 }),
  },
  searchBadgeIcon: {
    width: 40,
    height: "100%",
    borderRightWidth: 2.5,
    borderRightColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchInput: {
    flex: 1,
    height: "100%",
    paddingLeft: 10,
    paddingRight: 34,
    color: theme.colors.ink,
    fontFamily: theme.fonts.medium,
    fontSize: 14,
  },
  clearButton: {
    position: "absolute",
    right: 8,
    top: "50%",
    transform: [{ translateY: -11 }],
  },
  emptyWrap: {
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: theme.spacing.sm,
    paddingRight: 4,
  },
  itemWrap: {
    position: "relative",
    marginVertical: 4,
    paddingRight: 3,
    paddingBottom: 3,
  },
  itemShadow: {
    position: "absolute",
    left: 3,
    top: 3,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  item: {
    backgroundColor: theme.colors.surface,
    borderRadius: 0,
    paddingVertical: 11,
    paddingHorizontal: 14,
    paddingLeft: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 2.5 }),
  },
  itemSelected: {
    ...outline({ width: 3 }),
  },
  itemPressed: {
    transform: [{ translateX: 1.5 }, { translateY: 1.5 }],
  },
  itemStripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  itemText: {
    flex: 1,
    color: theme.colors.textDark,
    fontSize: 15,
    fontFamily: theme.fonts.medium,
    marginRight: 8,
  },
  itemTextSelected: {
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
  },
  selectedBadge: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    ...outline({ width: 2 }),
  },
  selectedBadgeText: {
    fontSize: 12,
    fontFamily: theme.fonts.extrabold,
    color: theme.colors.ink,
  },
  closeBtnWrap: {
    marginTop: theme.spacing.md,
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
  },
  closeBtnShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  closeBtn: {
    backgroundColor: theme.colors.accent,
    borderRadius: 0,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 3 }),
  },
  closeBtnPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  closeBtnHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  closeBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: theme.fonts.extrabold,
    textTransform: "uppercase",
    letterSpacing: 1,
    textShadowColor: "#000000",
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0,
  },
});
