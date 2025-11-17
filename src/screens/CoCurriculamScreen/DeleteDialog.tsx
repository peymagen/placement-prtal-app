import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { IDeleteDialogProps } from '../../types/type';

const DeleteDialog: React.FC<IDeleteDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to delete this record?',
}) => {
  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onClose}>
              <Text style={styles.text}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.delete} onPress={onConfirm}>
              <Text style={styles.text}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeleteDialog;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dialog: {
    width: 300,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  title: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  message: { textAlign: 'center', marginVertical: 10, color: '#555' },

  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },

  cancel: {
    backgroundColor: '#777',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  delete: {
    backgroundColor: '#D32F2F',
    padding: 10,
    borderRadius: 8,
    flex: 1,
  },
  text: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
});
