import { useMemo } from "react";
import { useColorScheme } from "react-native";
import { create } from "nativewind";
import tw from "./tailwind";

const styles = create(tw);

type CSSInterpolation = Parameters<typeof styles.style>[0];

export const useStyles = (style: CSSInterpolation) => {
  const colorScheme = useColorScheme();
  return useMemo(
    () =>
      colorScheme === "dark" ? styles.style([`dark`, style]) : styles.style(style),
    [colorScheme, style]
  );
};
