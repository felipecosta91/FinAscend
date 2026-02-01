import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface OnboardingViewProps {
  onComplete: () => void;
}

interface Slide {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
  color: string;
}

const slides: Slide[] = [
  {
    icon: "account-balance-wallet",
    title: "Controle seus Gastos",
    description:
      "Registre suas despesas diárias e acompanhe para onde seu dinheiro está indo. Visualize gráficos por categoria.",
    color: "#4C9A66",
  },
  {
    icon: "receipt-long",
    title: "Contas a Pagar",
    description:
      "Cadastre suas contas com data de vencimento e receba notificações antes delas vencerem. Nunca mais esqueça!",
    color: "#2196F3",
  },
  {
    icon: "local-activity",
    title: "Rolês com Orçamento",
    description:
      "Planeje saídas definindo um limite de gastos. Adicione itens e receba alertas quando estiver chegando no limite.",
    color: "#9C27B0",
  },
  {
    icon: "category",
    title: "Categorias Personalizadas",
    description:
      "Crie categorias com cores para organizar melhor suas despesas e visualizar a distribuição dos gastos.",
    color: "#FF9800",
  },
];

const { width } = Dimensions.get("window");

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onComplete,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / width);
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: (currentIndex + 1) * width,
        animated: true,
      });
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>Pular</Text>
      </TouchableOpacity>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {slides.map((slide, index) => (
          <View key={index} style={[styles.slide, { width }]}>
            <View
              style={[styles.iconContainer, { backgroundColor: slide.color }]}
            >
              <MaterialIcons name={slide.icon} size={80} color="#FFF" />
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.description}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentIndex === index && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.nextButton,
            { backgroundColor: slides[currentIndex].color },
          ]}
          onPress={handleNext}
        >
          <Text style={styles.nextText}>
            {currentIndex === slides.length - 1 ? "Começar" : "Próximo"}
          </Text>
          <MaterialIcons
            name={
              currentIndex === slides.length - 1 ? "check" : "arrow-forward"
            }
            size={20}
            color="#FFF"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  skipButton: {
    position: "absolute",
    top: 60,
    right: 20,
    zIndex: 10,
  },
  skipText: {
    color: "#666",
    fontSize: 16,
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0D1B12",
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 5,
  },
  dotActive: {
    backgroundColor: "#4C9A66",
    width: 30,
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  nextText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600",
  },
});
