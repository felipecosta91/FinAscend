import { cssInterop } from "nativewind";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";

cssInterop(View, { className: "style" });
cssInterop(Text, { className: "style" });
cssInterop(TextInput, { className: "style" });
cssInterop(ScrollView, { className: "style" });
cssInterop(FlatList, { className: "style" });
cssInterop(TouchableOpacity, { className: "style" });
cssInterop(SafeAreaView, { className: "style" });

export const tw = ``;
