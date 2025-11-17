// components/CustomToast.tsx
import React from 'react';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';

export const CustomToast = () => {
  const toastConfig = {
    success: (props: any) => (
      <BaseToast
        {...props}
        style={{ borderLeftColor: '#4CAF50', backgroundColor: '#E8F5E8' }}
        contentContainerStyle={{ paddingHorizontal: 15 }}
        text1Style={{
          fontSize: 16,
          fontWeight: 'bold',
          color: '#2E7D32',
        }}
        text2Style={{
          fontSize: 14,
          color: '#4CAF50',
        }}
      />
    ),
    error: (props: any) => (
      <ErrorToast
        {...props}
        style={{ borderLeftColor: '#F44336', backgroundColor: '#FFEBEE' }}
        contentContainerStyle={{ paddingHorizontal: 15 }}
        text1Style={{
          fontSize: 16,
          fontWeight: 'bold',
          color: '#C62828',
        }}
        text2Style={{
          fontSize: 14,
          color: '#F44336',
        }}
      />
    ),
    info: (props: any) => (
      <BaseToast
        {...props}
        style={{ borderLeftColor: '#2196F3', backgroundColor: '#E3F2FD' }}
        contentContainerStyle={{ paddingHorizontal: 15 }}
        text1Style={{
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1565C0',
        }}
        text2Style={{
          fontSize: 14,
          color: '#2196F3',
        }}
      />
    ),
  };

  return <Toast config={toastConfig} />;
};
