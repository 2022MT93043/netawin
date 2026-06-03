import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export const Loading: React.FC<{ size?: 'small' | 'large' | number }>= ({ size = 'large' }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size as any} color="#1a73e8" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Loading;
