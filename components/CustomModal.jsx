import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";

import { hardShadow, outline, theme } from "../utils/theme";

import NeoTitle from "./ui/NeoTitle";

const { width } = Dimensions.get("window");

// Detecta si un color o texto corresponde a una acción destructiva / peligro
const isDangerAction = (text = "", style = "") =>
  style === "destructive" ||
  style === "danger" ||
  /eliminar|borrar/i.test(text);

const CustomModal = memo(function CustomModal({
  visible,
  onClose,
  title,
  message,
  icon,
  iconColor,
  buttons,
}) {
  const accentColor = iconColor || theme.colors.primary;
  const isDarkAccent =
    accentColor === theme.colors.danger ||
    accentColor === theme.colors.accent ||
    accentColor === theme.colors.secondary ||
    accentColor === "#c63636";

  const resolvedButtons =
    buttons && buttons.length > 0
      ? buttons
      : [{ text: "Aceptar", onPress: onClose }];

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Animatable.View
          animation="zoomIn"
          duration={240}
          useNativeDriver
          style={styles.panelWrap}
        >
          {/* Sombra dura sólida del panel */}
          <View style={styles.panelShadow} />

          <View style={styles.panel}>
            {/* Barra superior estilo bloque Super Mario con remaches */}
            <View style={[styles.headerBar, { backgroundColor: accentColor }]}>
              <View style={styles.headerHighlight} />
              <View style={styles.rivetRow}>
                <View style={styles.rivet} />
                <View style={styles.rivet} />
              </View>
            </View>

            {/* Insignia cuadrada tipo bloque arcade para el icono */}
            <View style={styles.iconBadgeWrap}>
              <View style={styles.iconBadgeShadow} />
              <View
                style={[styles.iconBadge, { backgroundColor: accentColor }]}
              >
                <View style={styles.iconBadgeShine} />
                <View style={[styles.miniRivet, styles.miniRivetTL]} />
                <View style={[styles.miniRivet, styles.miniRivetTR]} />
                <View style={[styles.miniRivet, styles.miniRivetBL]} />
                <View style={[styles.miniRivet, styles.miniRivetBR]} />
                <Ionicons
                  name={icon || "checkmark-circle"}
                  size={34}
                  color={isDarkAccent ? "#FFFFFF" : theme.colors.ink}
                />
              </View>
            </View>

            {/* Título neobrutalista */}
            <NeoTitle
              text={title || ""}
              fontSize={20}
              shadowColor={theme.colors.primary}
              marginBottom={theme.spacing.xs}
            />

            {/* Mensaje enmarcado para mayor legibilidad */}
            {message ? (
              <View style={styles.messageBox}>
                <Text style={styles.modalText}>{message}</Text>
              </View>
            ) : null}

            {/* Botones con sombra dura y hundimiento al pulsar */}
            <View style={styles.buttonRow}>
              {resolvedButtons.map((button, index) => {
                const isCancel = button.style === "cancel";
                const isDanger =
                  !isCancel && isDangerAction(button.text, button.style);

                const btnBg = isCancel
                  ? theme.colors.surface
                  : isDanger
                    ? theme.colors.danger
                    : accentColor === "#c63636" ||
                        accentColor === theme.colors.danger
                      ? theme.colors.danger
                      : theme.colors.primary;

                const btnTextLight =
                  !isCancel &&
                  (isDanger ||
                    btnBg === theme.colors.danger ||
                    btnBg === theme.colors.accent ||
                    btnBg === theme.colors.secondary);

                return (
                  <View
                    key={`${button.text}-${index}`}
                    style={[
                      styles.buttonWrap,
                      resolvedButtons.length === 1 && styles.singleButtonWrap,
                    ]}
                  >
                    <View style={styles.buttonShadow} />
                    <Pressable
                      style={({ pressed }) => [
                        styles.button,
                        { backgroundColor: btnBg },
                        button.loading && styles.loadingButton,
                        pressed && styles.buttonPressed,
                      ]}
                      onPress={button.onPress}
                      disabled={button.loading || button.disabled}
                    >
                      <View style={styles.buttonHighlight} />
                      {button.loading ? (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator
                            size="small"
                            color={btnTextLight ? "#FFFFFF" : theme.colors.ink}
                          />
                          <Text
                            style={[
                              styles.buttonText,
                              btnTextLight && styles.buttonTextLight,
                            ]}
                          >
                            {button.loadingText || "Cargando..."}
                          </Text>
                        </View>
                      ) : (
                        <Text
                          style={[
                            styles.buttonText,
                            btnTextLight && styles.buttonTextLight,
                          ]}
                        >
                          {button.text}
                        </Text>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>

            {/* Remaches inferiores del panel */}
            <View style={styles.bottomRivetRow}>
              <View style={styles.rivet} />
              <View style={styles.rivet} />
            </View>
          </View>
        </Animatable.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    paddingHorizontal: theme.spacing.lg,
  },
  panelWrap: {
    width: Math.min(width * 0.88, 400),
    position: "relative",
    paddingRight: 6,
    paddingBottom: 6,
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
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 0,
    padding: theme.spacing.md,
    alignItems: "center",
    ...outline({ width: 3.5 }),
    ...hardShadow({ x: 4, y: 4, elevation: 8 }),
  },
  headerBar: {
    alignSelf: "stretch",
    height: 16,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.md,
    marginHorizontal: -theme.spacing.md,
    marginTop: -theme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: 8,
    position: "relative",
  },
  headerHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  rivetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomRivetRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: -4,
  },
  rivet: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: theme.colors.border,
  },

  // Insignia arcade del icono central
  iconBadgeWrap: {
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
    marginBottom: 10,
  },
  iconBadgeShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  iconBadge: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 3 }),
  },
  iconBadgeShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  miniRivet: {
    position: "absolute",
    width: 3.5,
    height: 3.5,
    backgroundColor: theme.colors.border,
  },
  miniRivetTL: {
    top: 4,
    left: 4,
  },
  miniRivetTR: {
    top: 4,
    right: 4,
  },
  miniRivetBL: {
    bottom: 4,
    left: 4,
  },
  miniRivetBR: {
    bottom: 4,
    right: 4,
  },

  // Caja de texto del mensaje
  messageBox: {
    alignSelf: "stretch",
    backgroundColor: theme.colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 4,
    marginBottom: 16,
    ...outline({ width: 2.5 }),
  },
  modalText: {
    fontSize: 14.5,
    lineHeight: 20,
    fontFamily: theme.fonts.medium,
    textAlign: "center",
    color: theme.colors.ink,
  },

  // Fila de botones
  buttonRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  buttonWrap: {
    flex: 1,
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
  },
  singleButtonWrap: {
    flex: 0,
    minWidth: 160,
  },
  buttonShadow: {
    position: "absolute",
    left: 4,
    top: 4,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.border,
  },
  button: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    ...outline({ width: 3 }),
  },
  buttonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  buttonHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  loadingButton: {
    opacity: 0.85,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  buttonText: {
    color: theme.colors.ink,
    fontFamily: theme.fonts.extrabold,
    textAlign: "center",
    fontSize: 14.5,
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  buttonTextLight: {
    color: "#FFFFFF",
    textShadowColor: "#000000",
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0,
  },
});

export default CustomModal;
