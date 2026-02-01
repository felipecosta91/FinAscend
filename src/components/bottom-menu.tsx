import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface BottomMenuProps {
  onHome?: () => void;
  onCategories?: () => void;
  onAccounts?: () => void;
  onRoles?: () => void;
  style?: ViewStyle;
  initialSelected?: "home" | "categories" | "accounts" | "roles";
  selected?: "home" | "categories" | "accounts" | "roles";
  onSelect?: (key: "home" | "categories" | "accounts" | "roles") => void;
}

export const BottomMenu: React.FC<BottomMenuProps> = ({
  onHome,
  onCategories,
  onAccounts,
  onRoles,
  style,
  initialSelected = "home",
  selected: controlledSelected,
  onSelect,
}) => {
  const [internalSelected, setInternalSelected] = useState<
    "home" | "categories" | "accounts" | "roles"
  >(initialSelected);

  useEffect(() => {
    if (controlledSelected) {
      setInternalSelected(controlledSelected);
    }
  }, [controlledSelected]);

  useEffect(() => {
    if (!controlledSelected) {
      setInternalSelected(initialSelected);
    }
  }, [initialSelected, controlledSelected]);

  const handleSelect = (
    item: "home" | "categories" | "accounts" | "roles",
    cb?: () => void,
  ) => {
    if (!controlledSelected) {
      setInternalSelected(item);
    }
    onSelect && onSelect(item);
    cb && cb();
  };

  const isHomeSelected = internalSelected === "home";
  const isCategoriesSelected = internalSelected === "categories";
  const isAccountsSelected = internalSelected === "accounts";
  const isRolesSelected = internalSelected === "roles";
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }, style]}>
      <TouchableOpacity
        style={styles.menuItem}
        activeOpacity={0.7}
        onPress={() => handleSelect("home", onHome)}
      >
        <MaterialIcons
          name="home"
          size={28}
          color={isHomeSelected ? "#4C9A66" : "#A9A9A9"}
        />
        <Text
          style={[styles.menuLabel, isHomeSelected && styles.menuLabelActive]}
        >
          Home
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.menuItem}
        activeOpacity={0.7}
        onPress={() => handleSelect("accounts", onAccounts)}
      >
        <MaterialIcons
          name="receipt-long"
          size={28}
          color={isAccountsSelected ? "#4C9A66" : "#A9A9A9"}
        />
        <Text
          style={[
            styles.menuLabel,
            isAccountsSelected && styles.menuLabelActive,
          ]}
        >
          Contas
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.menuItem}
        activeOpacity={0.7}
        onPress={() => handleSelect("roles", onRoles)}
      >
        <MaterialIcons
          name="local-activity"
          size={28}
          color={isRolesSelected ? "#4C9A66" : "#A9A9A9"}
        />
        <Text
          style={[styles.menuLabel, isRolesSelected && styles.menuLabelActive]}
        >
          Rolê
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.menuItem}
        activeOpacity={0.7}
        onPress={() => handleSelect("categories", onCategories)}
      >
        <MaterialIcons
          name="category"
          size={28}
          color={isCategoriesSelected ? "#4C9A66" : "#A9A9A9"}
        />
        <Text
          style={[
            styles.menuLabel,
            isCategoriesSelected && styles.menuLabelActive,
          ]}
        >
          Categorias
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: "#fdfefd",
  },
  menuItem: {
    alignItems: "center",
    gap: 4,
  },
  menuLabel: {
    color: "#0D1B12",
    fontSize: 12,
    fontWeight: "600",
  },
  menuLabelActive: {
    color: "#4C9A66",
  },
});
