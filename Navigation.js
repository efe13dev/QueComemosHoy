import { Entypo, FontAwesome, Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import AddRecipe from "./screens/AddRecipeScreen";
import DetailRecipe from "./screens/DetailRecipeScreen";
import HomeScreen from "./screens/HomeScreen";
import MyRecipes from "./screens/MyRecipesScreen";
import SplashScreen from "./screens/SplashScreen";
import { hardShadow, outline, theme } from "./utils/theme";

const Tab = createBottomTabNavigator();
const MyStack = createNativeStackNavigator();

function HomeStack() {
  return (
    <MyStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surfaceAlt,
          ...outline({ width: 3 }),
          ...hardShadow({ x: 2, y: 2, elevation: 4 }),
        },
        headerTintColor: theme.colors.textDark,
        headerTitleStyle: {
          fontFamily: theme.fonts.bold,
          textShadowColor: theme.colors.primary,
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 0,
        },
      }}
    >
      <MyStack.Screen
        name="HomeScreenStack"
        component={HomeScreen}
        options={{
          headerShown: false,
        }}
      />
      {/* <MyStack.Screen
        name='DetailRecipe'
        component={DetailRecipe}
        options={{
          headerTitle: 'Volver'
        }}
      /> */}
      <MyStack.Screen
        name="AddRecipe"
        component={AddRecipe}
        options={{
          headerTitle: "Actualizar Receta",
        }}
      />
    </MyStack.Navigator>
  );
}

function RecipesStack() {
  return (
    <MyStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surfaceAlt,
          ...outline({ width: 3 }),
          ...hardShadow({ x: 2, y: 2, elevation: 4 }),
        },
        headerTintColor: theme.colors.textDark,
        headerTitleStyle: {
          fontFamily: theme.fonts.bold,
          textShadowColor: theme.colors.primary,
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 0,
        },
      }}
    >
      <MyStack.Screen
        name="MyRecipes"
        component={MyRecipes}
        options={{
          headerShown: false,
        }}
      />
      <MyStack.Screen
        name="DetailRecipe"
        component={DetailRecipe}
        options={{
          headerTitle: "Volver",
        }}
      />
      <MyStack.Screen
        name="AddRecipe"
        component={AddRecipe}
        options={{
          headerTitle: "Actualizar Receta",
        }}
      />
    </MyStack.Navigator>
  );
}

// Configuración de tabs con sus colores de bloque estilo Mario HUD
const TAB_CONFIG = {
  Home: {
    label: "Inicio",
    activeColor: theme.colors.ink,
    badgeBg: theme.colors.primary,
  },
  MyRecipesScreen: {
    label: "Mis recetas",
    activeColor: "#FFFFFF",
    badgeBg: theme.colors.secondary,
  },
  AddRecipeScreen: {
    label: "Añadir receta",
    activeColor: theme.colors.ink,
    badgeBg: theme.colors.success,
  },
};

function TabLabel({ focused, routeName }) {
  const cfg = TAB_CONFIG[routeName];

  return (
    <Text
      style={[
        tabStyles.label,
        {
          color: theme.colors.ink,
          fontSize: focused ? 12 : theme.fontSize.xs,
          fontFamily: focused ? theme.fonts.extrabold : theme.fonts.medium,
          letterSpacing: focused ? 0.6 : 0.2,
        },
      ]}
    >
      {cfg?.label || routeName}
    </Text>
  );
}

function TabIcon({ focused, routeName, children }) {
  const cfg = TAB_CONFIG[routeName];

  return (
    <View
      style={[
        tabStyles.iconWrap,
        focused && [
          tabStyles.iconFocused,
          { backgroundColor: cfg?.badgeBg || theme.colors.primary },
        ],
      ]}
    >
      {children}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    backgroundColor: theme.colors.surfaceAlt,
    borderTopWidth: 4,
    borderTopColor: theme.colors.border,
    paddingTop: 6,
    ...outline({ width: 3 }),
    ...hardShadow({ x: 0, y: -2, elevation: 8 }),
  },
  label: {
    marginTop: 2,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 48,
    height: 32,
  },
  iconFocused: {
    ...outline({ width: 2.5 }),
    ...hardShadow({ x: 2, y: 2, elevation: 4 }),
    transform: [{ translateY: -2 }],
  },
});

function MyTabs() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: [
          tabStyles.bar,
          {
            height: 64 + bottomInset,
            paddingBottom: bottomInset,
          },
        ],
        tabBarActiveTintColor: theme.colors.ink,
        tabBarInactiveTintColor: theme.colors.textMuted,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarLabel: ({ focused }) => (
            <TabLabel focused={focused} routeName="Home" />
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} routeName="Home">
              <FontAwesome
                name="home"
                size={22}
                color={focused ? TAB_CONFIG.Home.activeColor : color}
              />
            </TabIcon>
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="MyRecipesScreen"
        component={RecipesStack}
        options={{
          tabBarLabel: ({ focused }) => (
            <TabLabel focused={focused} routeName="MyRecipesScreen" />
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} routeName="MyRecipesScreen">
              <Entypo
                name="bowl"
                size={21}
                color={focused ? TAB_CONFIG.MyRecipesScreen.activeColor : color}
              />
            </TabIcon>
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="AddRecipeScreen"
        component={AddRecipe}
        options={{
          tabBarLabel: ({ focused }) => (
            <TabLabel focused={focused} routeName="AddRecipeScreen" />
          ),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} routeName="AddRecipeScreen">
              <Ionicons
                name="add-circle"
                size={23}
                color={focused ? TAB_CONFIG.AddRecipeScreen.activeColor : color}
              />
            </TabIcon>
          ),
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  const [isSplashScreenVisible, setSplashScreenVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashScreenVisible(false);
    }, 2500); // Reducimos el tiempo de 3500ms a 2500ms para que el splash screen se muestre menos tiempo

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        {isSplashScreenVisible ? <SplashScreen /> : <MyTabs />}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
