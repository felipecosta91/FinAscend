//generate codebase src/components/statusbar.ts
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface StatusBarProps {
  month: string;
  onPrevious?: () => void;
  onNext?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({ month, onPrevious, onNext }) => {
  return (
    <View style={styles.container}>
      <ExpoStatusBar style="light" />
      <View style={styles.content}>
        <TouchableOpacity 
          style={styles.iconColumn}
          onPress={onPrevious}
        >
          <MaterialIcons name="navigate-before" size={50} style={{
            backgroundColor: '#E6F4EA',
            borderRadius: 25,
            padding: 2,

          }} color="#4C9A66" />
        </TouchableOpacity>
        <View style={styles.textColumn}>
          <Text style={styles.subTitle}>Período</Text>
          <Text style={styles.title}>{month}</Text>
        </View>
        <TouchableOpacity 
          style={styles.iconColumn}
          onPress={onNext}
        >
          <MaterialIcons name="navigate-next" size={50} style={{
            backgroundColor: '#E6F4EA',
            borderRadius: 25,
            padding: 2,

          }} color="#4C9A66" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 35,
    paddingBottom: 10,
    backgroundColor: '#F6F8F6CC',
    paddingHorizontal: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconColumn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textColumn: {
    flex: 1,
    justifyContent: 'center',
    marginLeft: '5%',
  },
  title: {
    color: '#0D1B12',
    fontSize: 18,
    fontWeight: 'bold',
  },
  subTitle: {
    color: '#4C9A66',
    fontSize: 12,
    marginBottom: 4,
  },
});
