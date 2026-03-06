import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(err, errorInfo) {
    // Log en dev, envoie à Sentry en production
    if (__DEV__) {
      console.error('ErrorBoundary caught:', err, errorInfo);
    }
    // Import dynamique pour éviter les problèmes de dépendance circulaire
    import('../services/sentry').then(({ captureError }) => {
      captureError(err, {
        componentStack: errorInfo?.componentStack,
        source: 'ErrorBoundary',
      });
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color={COLORS.accent} />
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>
            {this.props.fallbackMessage || 'An unexpected error occurred. Please try again.'}
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={this.handleRetry}
            accessibilityLabel="Retry"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="refresh" size={18} color={COLORS.white} />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.xl,
    gap: SIZES.md,
  },
  title: {
    color: COLORS.white,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  message: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    marginTop: SIZES.sm,
  },
  retryText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});

export default ErrorBoundary;
