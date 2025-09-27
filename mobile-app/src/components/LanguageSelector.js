import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLanguage } from '../utils/LanguageContext';
import { LANGUAGES } from '../utils/translations';

const LanguageSelector = () => {
  const { language, changeLanguage } = useLanguage();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Language / भाषा चुनें / மொழியைத் தேர்ந்தெடுக்கவும்</Text>
      <View style={styles.languageButtons}>
        {LANGUAGES.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.languageButton,
              language === lang.code && styles.activeLanguage,
            ]}
            onPress={() => changeLanguage(lang.code)}
          >
            <Text style={[
              styles.languageText,
              language === lang.code && styles.activeLanguageText,
            ]}>
              {lang.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    marginVertical: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  languageButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  languageButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 5,
    marginVertical: 5,
  },
  activeLanguage: {
    backgroundColor: '#4CAF50',
  },
  languageText: {
    fontSize: 14,
  },
  activeLanguageText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default LanguageSelector;