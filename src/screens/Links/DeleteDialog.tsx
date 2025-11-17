import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { IDeleteDialogProps } from '../../types/type';

const DeleteDialog: React.FC<IDeleteDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to delete this?',
}) => {
  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.dialog}>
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
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialog: {
    backgroundColor: 'white',
    borderRadius: 10,
    width: 300,
    padding: 20,
  },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  message: { marginVertical: 10, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  cancel: {
    backgroundColor: '#666',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  delete: {
    backgroundColor: '#D32F2F',
    padding: 12,
    borderRadius: 8,
    flex: 1,
  },
  btnText: { color: 'white', textAlign: 'center', fontWeight: '600' },
});
