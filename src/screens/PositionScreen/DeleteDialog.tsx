import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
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
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.row}>
            <TouchableOpacity style={styles.cancel} onPress={onClose}>
              <Text style={styles.btnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.delete} onPress={onConfirm}>
              <Text style={styles.btnText}>Delete</Text>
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
    backgroundColor: '#0005',
    justifyContent: 'center',
    alignItems: 'center',
  },
  box: {
    width: 300,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  title: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  message: {
    textAlign: 'center',
    marginVertical: 10,
    color: '#555',
  },

  row: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  cancel: {
    flex: 1,
    backgroundColor: '#777',
    padding: 12,
    borderRadius: 8,
  },
  delete: {
    flex: 1,
    backgroundColor: '#D32F2F',
    padding: 12,
    borderRadius: 8,
  },
  btnText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
});
